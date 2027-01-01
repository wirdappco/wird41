# WIRD · وِرد

## Deploy (GitHub + Cloudflare)
1. Create a GitHub repository and upload everything **inside** this folder, keeping `public/` and `src/`. `wrangler.jsonc` must be at the top level.
2. Cloudflare dashboard → Workers & Pages → Create → Import a repository. Project name: `thabat`. Build command: empty. Deploy command: `npx wrangler deploy`.

No API keys are required. All prayer times, Hijri dates, and Quran audio use free, open online services.

## Online services (no API key needed)
- Clock sync: this Worker (`/api/time`), with AlAdhan `currentTimestamp` as fallback
- Hijri date & prayer times (worldwide): `api.aladhan.com` (supports auto-detection by country, plus manual calculation method & Asr school selection)
- Quran audio: `cdn.islamic.network`

## Check after deploying
- Home page shows "Clock synced online ✓" and the date line says "online".
- Compare prayer times with your local mosque or official timetable (adjust the calculation method or Asr school under Me → Reminders if needed).

## Android app
1. Deploy the website first. Optional: in `public/index.html`, replace `https://YOUR-SITE.workers.dev` with your live Worker URL if you want the Android app to use your Worker for `/api/time` (otherwise it automatically falls back to AlAdhan).
2. Upload everything to GitHub, including the hidden `.github` folder.
3. GitHub → Actions → Build Android app → open the finished run → download `thabat-apk`, unzip it, open the APK on your phone and allow installing it.
4. Open the app, set your city/country and goals, allow notifications and exact alarms, then test one under Me → Reminders.

Each new build is signed with a new test key: uninstall the old app before installing (this erases its data). A release key fixes this.

## Notifications and alarm
- Android: GitHub Actions creates the Android project and downloads the Adhan (AlAdhan a1, Ahmad al-Nafees) into the APK. Uninstall the old app before installing.
- iPhone: deploy the site, add it to the Home Screen, open it, then Me → Turn on notifications. The Worker's Durable Object sends the push; no keys to set up.
