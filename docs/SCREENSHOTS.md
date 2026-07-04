# Screenshots

This repository ships as source, not as a hosted build, so screenshots
aren't pre-rendered into the repo. Capture them yourself in under a
minute once the app is running — this also doubles as a sanity check that
your setup works before recording the demo video.

```bash
cd frontend
npm install
npm run dev
```

Then, with the dev server at `http://localhost:3000`:

1. **Landing — hero** — full viewport of `/`, showing the headline and the
   `CipherVisualizer` ciphertext panel.
2. **Landing — why FHE** — the three-card comparison section
   (`#why-fhe`).
3. **Landing — features** — the six feature cards (`#features`).
4. **Landing — FAQ** — one accordion item expanded (`#faq`).
5. **Dashboard — wallet connect** — the pre-connection state at
   `/dashboard`.
6. **Dashboard — encrypted form** — mid-fill, showing the live ciphertext
   preview strings next to each field.
7. **Dashboard — decision (eligible)** — the green/teal success state of
   `DecisionCard`.
8. **Dashboard — decision (not eligible)** — the red/high-risk state, from
   a second test wallet with a deliberately high debt-to-income ratio.

Suggested tool: your OS screenshot utility or the browser's built-in
device-toolbar capture (Chrome DevTools → Cmd/Ctrl+Shift+P → "Capture full
size screenshot") for clean, chrome-free captures. Save into
`docs/screenshots/` and reference them from the main `README.md` once
captured.
