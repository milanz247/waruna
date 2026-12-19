# Add Guest Count to the existing RSVP sheet

The invitation sends a numeric `Guest Count` in the existing JSON payload. If the Apps Script writes a fixed array of columns, add the companion [guest-count.gs](guest-count.gs) to that same Apps Script project.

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
