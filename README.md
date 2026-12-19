# Ceylon Elegance · Upeksha & Sam

A bilingual App Router invitation for 30 January 2027. Use Node 22 LTS and npm.

## Local setup

Run `npm ci`. Copy `.env.example` to `.env.local` if it does not exist. Set WEB3FORMS_ACCESS_KEY to the existing Web3Forms key and GOOGLE_SHEETS_WEBHOOK_URL to the deployed Apps Script URL ending in /exec. Keep both server-only. Restart after changes.

Run `npm run dev` and visit http://localhost:3000. Run `npm run lint`, `npx tsc --noEmit`, then `npm run build` and `npm start` for production.

## Deployment

Import the project root into Vercel with the Next.js preset. Set both environment variables for production and redeploy the updated revision. For Node hosting run the production commands above behind HTTPS. Keep the server running for the Sheets backup. Static export cannot run this RSVP route. Use app/icon.svg as the browser icon. Remove the old app/favicon.ico if merging into an older checkout.

POST /api/rsvp validates the guest, participation, message and language. Without both settings it returns 503. Web3Forms confirmation triggers a separate Sheets backup. Check server logs for backup failures. Use mocked HTTP responses during tests to avoid sending invitations or changing guest data.

## Editing

Edit config/wedding.ts for couple, optional sections, venue, contacts, media, and calendar timestamps. Keep the +05:30 offset. The event runs from 5 pm to midnight in Colombo. The Poruwa time on the timeline is 5:38 pm. Update matching display text, story and schedule in locales/en.ts and locales/si.ts. Design tokens are in app/globals.css.

The portrait and illustration are distinct WebP files in public/images. The local recording is included as supplied. Confirm permission for public playback before publishing. Font licenses are in public/fonts. The botanical artwork, paper, seal and envelope are in public/artwork and public/svg. Editorial references include [Bliss & Bone](https://blissandbone.com/resources/examples-of-wedding-websites) and [Paperless Post](https://www.paperlesspost.com/wedding).

### Personalized invitations

Use `/?guest=Anjali%20Perera` with a URL-encoded display name. Add `&prefill=0` to show the dedication without filling in the RSVP field. Guests can edit the suggested name. Use display names suitable for a shareable link.

### Guestbook moderation

Guestbook submissions use Web3Forms and arrive privately under the subject “Guestbook wish awaiting review.” Set `GUESTBOOK_WEB3FORMS_ACCESS_KEY` in the deployment environment to route wishes to a separate inbox. The site's existing Web3Forms key is used when the guestbook-specific key is blank. No wish appears automatically.

Review the wish and its public display name, then add approved entries with a unique ID to `config/guestbook.ts` and redeploy. Remove an entry from that file and redeploy to take it down. The guest information and guestbook can be switched off in `config/wedding.ts`.

### Venue artwork and album

The Waters Edge watercolor uses the architecture and landscape in the reference photograph from the [Waters Edge listing](https://www.tripadvisor.com/Restaurant_Review-g293962-d2664837-Reviews-Waters_Edge-Colombo_Western_Province.html). The illustration is separate from the map and does not depict the confirmed reception hall.

Add original photographs to the gallery configuration in `config/wedding.ts`. The optional localized `note` field can hold a date, location, or memory once the couple has verified it.
