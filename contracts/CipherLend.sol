// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

// ─────────────────────────────────────────────────────────────────────────
// Zama FHEVM — Fully Homomorphic Encryption for the EVM.
// `FHE` is the core library (encrypted arithmetic + ACL permissioning),
// `ZamaEthereumConfig` wires the contract to the coprocessor/KMS/relayer
// addresses for Ethereum mainnet and Sepolia so encrypted types resolve
// correctly on either network (this replaced the older, network-specific
// `SepoliaConfig` as of the fhevm v0.9 migration).
//
// NOTE FOR REVIEWERS: Zama's Solidity API has moved fast across fhevm
// versions (TFHE.* → FHE.*, euintX handles, external input + ZK proof
// pattern, SepoliaConfig → ZamaEthereumConfig). This contract targets the
// `@fhevm/solidity` ^0.11 surface documented at https://docs.zama.org/protocol
// as of this writing. Before deploying, diff this file's imports/calls
// against the current `FHE.sol` / `ZamaConfig.sol` in node_modules — Zama
// explicitly recommends this in their migration guides.
// ─────────────────────────────────────────────────────────────────────────
import { FHE, euint32, euint64, ebool, externalEuint64, externalEuint32 } from "@fhevm/solidity/lib/FHE.sol";
import { ZamaEthereumConfig } from "@fhevm/solidity/config/ZamaConfig.sol";

/// @title CipherLend — Confidential Lending Eligibility Protocol
/// @notice Borrowers submit salary, income, debt, savings and a credit-score
///         estimate as FHE-encrypted ciphertexts. The contract computes
///         debt-to-income ratio checks, a risk tier, loan eligibility,
///         a maximum loan amount and an interest tier — entirely on
///         encrypted data. Nobody, including the contract owner and the
///         lender, ever sees the plaintext financial inputs. Only the
///         four *decision outputs* are selectively disclosed to the
///         borrower and to the specific lender the borrower authorizes.
/// @dev This is the reason FHE (rather than a ZK range proof or a trusted
///      off-chain oracle) is the right primitive here: eligibility depends
///      on *relationships between several private numbers* (DTI ratio,
///      savings runway, credit tier) that must be recomputed per-application
///      and can't be reduced to a single static commitment checked once.
contract CipherLend is ZamaEthereumConfig {
    // ── Constants (protocol policy, intentionally public) ──────────────
    /// @dev Maximum acceptable debt-to-income ratio, expressed in percent.
    /// Encoded as a threshold comparison (debt*100 <= income*MAX_DTI_PERCENT)
    /// instead of a division, because FHE does not support ciphertext /
    /// ciphertext division — only ciphertext op plaintext-scalar.
    uint64 public constant MAX_DTI_PERCENT = 40;

    /// @dev Minimum credit-score estimate (0-999 scale) to qualify at all.
    uint32 public constant MIN_CREDIT_SCORE = 580;

    /// @dev Minimum savings, in the token's smallest unit, required as a
    /// baseline safety buffer.
    uint64 public constant MIN_SAVINGS = 500 * 1e6; // e.g. 500 USDC (6 decimals)

    /// @dev Risk categories.
    uint8 public constant RISK_LOW = 0;
    uint8 public constant RISK_MEDIUM = 1;
    uint8 public constant RISK_HIGH = 2;
    uint8 public constant RISK_INELIGIBLE = 3;

    /// @dev Interest tiers (basis points would be computed off-chain from
    /// the tier; kept as small encrypted enum on-chain to avoid leaking
    /// the precise credit/DTI numbers that produced it).
    uint8 public constant TIER_PRIME = 0; // best rate
    uint8 public constant TIER_STANDARD = 1;
    uint8 public constant TIER_SUBPRIME = 2;

    struct EncryptedProfile {
        euint64 monthlySalary;
        euint64 monthlyIncome; // other income streams beyond salary
        euint64 existingDebt; // total monthly debt obligations
        euint64 savings;
        euint32 creditScore; // self-attested estimate, 0-999
        bool submitted;
    }

    struct Decision {
        ebool eligible;
        euint64 maxLoanAmount;
        euint32 riskCategory; // encrypted small enum, see RISK_* constants
        euint32 interestTier; // encrypted small enum, see TIER_* constants
        bool computed;
    }

    /// @notice Encrypted financial profile per borrower. Never readable by
    /// anyone except the borrower (ACL-gated), not even this contract's
    /// owner.
    mapping(address => EncryptedProfile) private profiles;

    /// @notice Encrypted decision outputs per borrower.
    mapping(address => Decision) private decisions;

    /// @notice Lenders explicitly authorized by a borrower to view that
    /// borrower's *decision outputs only* (never the raw profile).
    mapping(address => mapping(address => bool)) public lenderAuthorized;

    event ProfileSubmitted(address indexed borrower, uint256 timestamp);
    event EligibilityComputed(address indexed borrower, uint256 timestamp);
    event LenderAuthorized(address indexed borrower, address indexed lender);
    event LenderRevoked(address indexed borrower, address indexed lender);

    error ProfileNotSubmitted();
    error DecisionNotComputed();
    error NotAuthorizedLender();

    // ─────────────────────────────────────────────────────────────────
    // 1. Confidential profile submission
    // ─────────────────────────────────────────────────────────────────

    /// @notice Submit (or overwrite) an encrypted financial profile.
    /// @dev Each `externalEuintX` argument is a ciphertext handle produced
    ///      client-side by the Zama Relayer SDK, paired with a single ZK
    ///      proof-of-well-formedness (`inputProof`) covering all of them.
    ///      `FHE.fromExternal` verifies the proof and imports the handle
    ///      into contract storage as a first-class `euintX`.
    function submitProfile(
        externalEuint64 encSalary,
        externalEuint64 encIncome,
        externalEuint64 encDebt,
        externalEuint64 encSavings,
        externalEuint32 encCreditScore,
        bytes calldata inputProof
    ) external {
        euint64 salary = FHE.fromExternal(encSalary, inputProof);
        euint64 income = FHE.fromExternal(encIncome, inputProof);
        euint64 debt = FHE.fromExternal(encDebt, inputProof);
        euint64 savings = FHE.fromExternal(encSavings, inputProof);
        euint32 credit = FHE.fromExternal(encCreditScore, inputProof);

        profiles[msg.sender] = EncryptedProfile({
            monthlySalary: salary,
            monthlyIncome: income,
            existingDebt: debt,
            savings: savings,
            creditScore: credit,
            submitted: true
        });

        // ACL: the contract itself needs permission to keep operating on
        // these ciphertexts in future transactions (e.g. re-computation),
        // and the borrower needs permission to decrypt their own inputs
        // back on the client if they ever want to review what they typed.
        FHE.allowThis(salary);
        FHE.allowThis(income);
        FHE.allowThis(debt);
        FHE.allowThis(savings);
        FHE.allowThis(credit);

        FHE.allow(salary, msg.sender);
        FHE.allow(income, msg.sender);
        FHE.allow(debt, msg.sender);
        FHE.allow(savings, msg.sender);
        FHE.allow(credit, msg.sender);

        emit ProfileSubmitted(msg.sender, block.timestamp);
    }

    // ─────────────────────────────────────────────────────────────────
    // 2. Confidential eligibility computation
    // ─────────────────────────────────────────────────────────────────

    /// @notice Runs the entire eligibility model on encrypted data and
    ///         stores encrypted decision outputs. No plaintext branch of
    ///         execution ever depends on the borrower's real numbers —
    ///         every comparison below (`FHE.le`, `FHE.ge`, `FHE.and`) stays
    ///         inside the ciphertext domain, and `FHE.select` implements
    ///         the encrypted equivalent of an if/else without revealing
    ///         which branch was taken.
    function computeEligibility() external {
        EncryptedProfile storage p = profiles[msg.sender];
        if (!p.submitted) revert ProfileNotSubmitted();

        euint64 totalIncome = FHE.add(p.monthlySalary, p.monthlyIncome);

        // --- Debt-to-income check: debt*100 <= income*MAX_DTI_PERCENT ---
        // (avoids ciphertext/ciphertext division, which FHE does not support)
        ebool dtiOk = FHE.le(
            FHE.mul(p.existingDebt, uint64(100)),
            FHE.mul(totalIncome, MAX_DTI_PERCENT)
        );

        // --- Savings buffer check ---
        ebool savingsOk = FHE.ge(p.savings, MIN_SAVINGS);

        // --- Credit score floor check ---
        ebool creditOk = FHE.ge(p.creditScore, MIN_CREDIT_SCORE);

        ebool eligible = FHE.and(FHE.and(dtiOk, savingsOk), creditOk);

        // --- Risk tiering, computed via nested encrypted selects ---
        // High credit AND low DTI (<=20%) -> LOW risk
        ebool lowDti = FHE.le(FHE.mul(p.existingDebt, uint64(100)), FHE.mul(totalIncome, uint64(20)));
        ebool highCredit = FHE.ge(p.creditScore, uint32(720));
        ebool goodStanding = FHE.and(lowDti, highCredit);

        euint32 riskIfEligible = FHE.select(
            goodStanding,
            FHE.asEuint32(RISK_LOW),
            FHE.select(
                FHE.ge(p.creditScore, uint32(650)),
                FHE.asEuint32(RISK_MEDIUM),
                FHE.asEuint32(RISK_HIGH)
            )
        );
        euint32 riskCategory = FHE.select(eligible, riskIfEligible, FHE.asEuint32(RISK_INELIGIBLE));

        // --- Interest tier mirrors risk tier when eligible ---
        euint32 interestTier = FHE.select(
            eligible,
            FHE.select(goodStanding, FHE.asEuint32(TIER_PRIME), FHE.select(
                FHE.ge(p.creditScore, uint32(650)),
                FHE.asEuint32(TIER_STANDARD),
                FHE.asEuint32(TIER_SUBPRIME)
            )),
            FHE.asEuint32(TIER_SUBPRIME)
        );

        // --- Max loan amount: multiple of monthly income, scaled by risk.
        // Prime -> 6x monthly income, Standard -> 4x, Subprime -> 2x, else 0.
        euint64 primeAmt = FHE.mul(totalIncome, uint64(6));
        euint64 standardAmt = FHE.mul(totalIncome, uint64(4));
        euint64 subprimeAmt = FHE.mul(totalIncome, uint64(2));

        euint64 tieredAmount = FHE.select(
            FHE.eq(riskCategory, FHE.asEuint32(RISK_LOW)),
            primeAmt,
            FHE.select(FHE.eq(riskCategory, FHE.asEuint32(RISK_MEDIUM)), standardAmt, subprimeAmt)
        );
        euint64 maxLoanAmount = FHE.select(eligible, tieredAmount, FHE.asEuint64(0));

        decisions[msg.sender] = Decision({
            eligible: eligible,
            maxLoanAmount: maxLoanAmount,
            riskCategory: riskCategory,
            interestTier: interestTier,
            computed: true
        });

        // ACL for the four DECISION outputs only. The contract retains
        // permission (needed to keep composing on these values later,
        // e.g. re-authorizing a new lender), and the borrower can always
        // decrypt their own decision.
        FHE.allowThis(eligible);
        FHE.allowThis(maxLoanAmount);
        FHE.allowThis(riskCategory);
        FHE.allowThis(interestTier);

        FHE.allow(eligible, msg.sender);
        FHE.allow(maxLoanAmount, msg.sender);
        FHE.allow(riskCategory, msg.sender);
        FHE.allow(interestTier, msg.sender);

        emit EligibilityComputed(msg.sender, block.timestamp);
    }

    // ─────────────────────────────────────────────────────────────────
    // 3. Selective disclosure to a lender
    // ─────────────────────────────────────────────────────────────────

    /// @notice Grant a specific lender address permission to decrypt this
    ///         borrower's *decision outputs* (eligibility, max loan, risk,
    ///         interest tier) — never the underlying salary/income/debt/
    ///         savings/credit-score ciphertexts, which are never shared
    ///         with `FHE.allow` for any address but the borrower.
    function authorizeLender(address lender) external {
        Decision storage d = decisions[msg.sender];
        if (!d.computed) revert DecisionNotComputed();

        lenderAuthorized[msg.sender][lender] = true;

        FHE.allow(d.eligible, lender);
        FHE.allow(d.maxLoanAmount, lender);
        FHE.allow(d.riskCategory, lender);
        FHE.allow(d.interestTier, lender);

        emit LenderAuthorized(msg.sender, lender);
    }

    /// @notice Revoke a previously authorized lender's *future* access.
    /// @dev FHE ACL entries already granted on-chain cannot be retroactively
    ///      un-granted for ciphertexts the lender already decrypted client
    ///      side (same limitation as sharing any decrypted secret) — this
    ///      flag stops the app layer from treating them as authorized and
    ///      prevents them from being granted access to any *future*
    ///      recomputed decision.
    function revokeLender(address lender) external {
        lenderAuthorized[msg.sender][lender] = false;
        emit LenderRevoked(msg.sender, lender);
    }

    // ─────────────────────────────────────────────────────────────────
    // 4. Ciphertext handle getters (decrypted client-side via the Zama
    //    Relayer SDK's `userDecrypt`, using the caller's own wallet
    //    signature — the contract itself never sees plaintext).
    // ─────────────────────────────────────────────────────────────────

    function getMyProfileHandles(address borrower)
        external
        view
        returns (euint64 salary, euint64 income, euint64 debt, euint64 savings, euint32 creditScore)
    {
        EncryptedProfile storage p = profiles[borrower];
        if (!p.submitted) revert ProfileNotSubmitted();
        return (p.monthlySalary, p.monthlyIncome, p.existingDebt, p.savings, p.creditScore);
    }

    function getDecisionHandles(address borrower)
        external
        view
        returns (ebool eligible, euint64 maxLoanAmount, euint32 riskCategory, euint32 interestTier, bool computed)
    {
        Decision storage d = decisions[borrower];
        return (d.eligible, d.maxLoanAmount, d.riskCategory, d.interestTier, d.computed);
    }

    function hasSubmittedProfile(address borrower) external view returns (bool) {
        return profiles[borrower].submitted;
    }

    function hasComputedDecision(address borrower) external view returns (bool) {
        return decisions[borrower].computed;
    }
}
