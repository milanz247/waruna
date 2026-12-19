# Eternal Romance · Upeksha & Sam

The invitation runs on Next.js. To update photographs, replace the named files below, then rebuild and redeploy. You can make the updates without editing React components.

## Replace the section images

Keep the filename, casing and WebP format. Dimensions are recommendations in pixels. Use a centered composition for the hero so the artwork works in both tall and wide crops.

| File under `public/images/` | Purpose | Recommended dimensions |
| --- | --- | --- |
| `hero/wedding-illustration.webp` | Cinematic hero, envelope reveal and source for the automatic share card | 1600 × 1600 |
| `story/first-encounter/upeksha.webp` | Upeksha’s individual First Encounter portrait | 900 × 1200 |
| `story/first-encounter/sam.webp` | Sam’s individual First Encounter portrait | 900 × 1200 |
| `story/our-journey.webp` | Our Journey | 1350 × 1800 |
| `story/the-proposal.webp` | The Proposal | 1500 × 1200 |
| `venue/venue.webp` | Waters Edge artwork or venue photo | 1280 × 720 |
| `gallery/01.webp`, `gallery/02.jpg`, and so on | Gallery photographs | 1600–2200 px on the longest side |
| `artwork/eternal-roses.webp` | Transparent envelope decoration | 850 × 638 |
| `artwork/handmade-paper.webp` | Paper texture | 1200 × 900 |
| `artwork/story-placeholder.webp` | Reference used to recognize the empty story slots | 1200 × 960 |

First Encounter shows initials until you add the two individual portraits. Use portrait-oriented WebP files and restart the preview or redeploy after adding them. Our Journey uses the supplied couple portrait. The original photo, illustration and recording are preserved in `content/`. The venue artwork is a watercolor of the [Waters Edge exterior](https://www.tripadvisor.com/Restaurant_Review-g293962-d2664837-Reviews-Waters_Edge-Colombo_Western_Province.html).

### Add or remove gallery photographs

Drop JPG, JPEG, PNG, WebP or AVIF files in `public/images/gallery/`. Number them in viewing order, such as `01.webp`, `02.jpg`, and `11.avif`. Hidden files, unsupported formats and corrupt images are skipped. An empty folder hides the gallery and its menu link.

Restart `npm run dev` after photo changes. Production always needs a rebuild and redeployment. The npm commands regenerate the photo manifest, dimensions and share card. For optional text, add a filename with approved English or Sinhala captions in `config/images.ts`.

## Edit content, theme or music

- **Wedding details** are in `config/wedding.ts`. Edit both language entries for the story, ceremony, reception and schedule. The countdown, spouse names, dates, local time zone, contacts and directions use this configuration. Keep a timezone offset on the event start and end timestamps.
- **Optional features** use `sections`, `invitation`, `effects` and `audio` in the same file.
- **Colors and spacing** use CSS tokens at the top of `app/globals.css` and shared theme defaults in `config/theme.ts`. The local fonts are registered in `app/layout.tsx`. The favicon is `app/icon.svg`.
- **Music** can be changed by replacing `public/audio/a-thousand-years.mp3` or editing the audio path. Set `audio.enabled` to `false` to disable music. Confirm public playback permission before publishing.
- **Personalized guest links** use `/guest/[name]` (for example `/guest/Milan` or `/guest/Perera-Family`) or `/?guest=Waruna`. Append `?prefill=0` to leave the RSVP field empty.
- **Organizer invitation generator (`/invite-guest`)** lets you enter any English or Sinhala guest name, generate a personalized URL using the configured production domain (`https://upeksha-sam-wedding-30.vercel.app` by default in `config/wedding.ts`, overridable with `NEXT_PUBLIC_SITE_URL` or `SITE_URL`), copy the link or full WhatsApp message, and share directly via WhatsApp or native device sharing. It is intentionally omitted from public navigation and marked `noindex, nofollow`.
- **Organizer authentication** is enforced server-side on `/invite-guest` when `INVITE_GUEST_PASSWORD` is set in `.env.local` (local) or Vercel Environment Variables (production). When configured, organizers sign in with that password via an `HttpOnly`, HMAC-signed session cookie before the generator renders. Optionally set `INVITE_SESSION_SECRET` to sign session cookies independently. Personalized `/guest/[name]` links remain public without login. Guest names encoded in URLs may be visible to recipients, browser history, and link-preview services, and are never stored on the server.
- **Guestbook moderation** is via private email. Add reviewed wishes to `config/guestbook.ts` and redeploy to publish them. Use the display name the guest submitted.

## Local setup and checks

Use Node.js 22.18 or newer. Run `npm ci` and `npm run dev`, then open http://localhost:3000. Run `npm run typecheck`, `npm run lint` and `npm run build` for release checks. Run `npm start` to preview the production build.

For live RSVP delivery, copy `.env.example` to `.env.local` and set the existing values for `WEB3FORMS_ACCESS_KEY` and `GOOGLE_SHEETS_WEBHOOK_URL`. Use `GUESTBOOK_WEB3FORMS_ACCESS_KEY` for a separate private wish inbox, or leave it blank to use the existing Web3Forms destination. Set `INVITE_GUEST_PASSWORD` to password-protect `/invite-guest` for organizers, and optionally set `SITE_URL` / `NEXT_PUBLIC_SITE_URL` to override the production link origin. Keep credentials in the environment. Use mocked submissions during development.

The app sends RSVP data independently to Web3Forms and the Google Sheets Apps Script deployment. Set `GOOGLE_SHEETS_WEBHOOK_URL` to the deployed `https://script.google.com/macros/s/…/exec` address. A successful delivery to either destination is accepted. Check server logs for failures on the other destination. Apply the same environment setting in Vercel and redeploy if the production variable changes.

## Deploy to Vercel

1. Import the repository with the Next.js preset. Set the project name to `upekshaandsam` if available.
2. Use Node.js 22 or 24 and the default npm build command, `npm run build`. Keep the server routes enabled for RSVP and guestbook.
3. Add the environment variables above in Vercel. Set `SITE_URL` to the assigned HTTPS production origin if you use a custom domain or disable [Vercel system environment variables](https://vercel.com/docs/environment-variables/system-environment-variables#vercel_project_production_url). Otherwise the share card uses the Vercel production domain.
4. After deployment, verify the envelope, photographs, share preview and a personalized link on the assigned domain. Only put photos you intend guests to see in `public/`.

The monogram icon, page metadata and social preview are part of the build. The preferred hostname `upekshaandsam.vercel.app` depends on availability.
