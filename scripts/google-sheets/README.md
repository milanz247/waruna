# Add Guest Count to the existing RSVP sheet

The invitation sends a numeric `Guest Count` in the existing JSON payload. It also sends the count as text in `Language` so new RSVPs populate the existing **Language** column. A declined RSVP sends `"0"` there to preserve zero when Apps Script uses an empty-value fallback. Web3Forms still receives the actual language code.

To migrate to a dedicated column later, add [guest-count.gs](guest-count.gs) to the same Apps Script project and remove the `Language` override from the Sheets request in `app/api/rsvp/route.ts`.

1. In the existing `doPost(e)`, keep its JSON parsing, sheet selection, and response. Replace its RSVP append call with the helper call below. Pass the parsed JSON object and the same array of values the script already writes.

   ```js
   // Before
   sheet.appendRow(existingRow);

   // After
   appendRsvpWithGuestCount_(sheet, existingRow, payload);
   ```

   If the headers are below row 1, pass the actual header row as a fourth argument. If the current append block already holds a script lock, let the helper take that lock for the replacement append.

2. Save the script. Open **Deploy → Manage deployments**, edit the existing Web App deployment, select **New version**, and deploy. Editing the existing deployment preserves its `/exec` URL and environment settings. [Google Apps Script deployment guide](https://developers.google.com/apps-script/concepts/deployments#edit_a_versioned_deployment)
3. The helper adds **Guest Count** to the right of the existing columns on its first write, or uses the existing column with that name. Previous rows remain intact and their new cells stay blank. A declined RSVP stores numeric `0`.

The live web app and spreadsheet were not changed from the project workspace. Use mocked inputs or a copy of the sheet to verify the migration.
