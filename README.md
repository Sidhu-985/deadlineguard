# DeadlineGuard

Compare contest dates with the announcements behind them. Run `npm ci` and `npm run dev` to preview locally.

## Deployment

The demo compares sample 01 (12 February 2027) with a fictional SYNTHETIC result date (14 February 2027). Open **View evidence** to inspect either quote. Select **Sample 01 only** to remove the conflict. Neither source gives a Build with Codex submission deadline. PS5 + GTA 6 dates stay separate.

Use Node.js 24 on a Next.js host with `npm ci` and `npm run build`. Keep the checked-in samples and tests/fixtures directory available during the build. The home page is prerendered from saved data only. No model, API key or environment variables are required. Preview the production build with `npx next start`.

**Live URL** — [DeadlineGuard demo](https://deadlineguard-tan.vercel.app)
