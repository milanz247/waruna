# Update the existing RSVP Google Sheets webhook

[rsvp-webhook.gs](rsvp-webhook.gs) is the complete RSVP web app script. It appends new responses to the existing tab, reuses recognized column headers, and adds missing headers to the right. An existing **Guest Count** column is reused for the confirmed count. Declines are written as numeric zero. Earlier rows and columns stay in place.

1. Open the Apps Script project for the web app already configured in `GOOGLE_SHEETS_WEBHOOK_URL`. Save a copy of its current code.
2. In **Project Settings → Script properties**, set `RSVP_SPREADSHEET_ID` to the ID between `/d/` and `/edit` in the existing spreadsheet URL, and set `RSVP_SHEET_NAME` to the exact existing RSVP tab name. Set `RSVP_HEADER_ROW` only if the headers are below row 1.
3. Replace the RSVP `doPost(e)` with the script in [rsvp-webhook.gs](rsvp-webhook.gs). Keep any unrelated handlers. If the current `doPost` handles other forms too, preserve those branches and use the new handler for RSVP data only. Check `RSVP_COLUMNS` against the existing tab and add aliases for any custom RSVP headers before deploying.
4. Test against a copy of the existing spreadsheet with mocked accepted and declined responses. Confirm that a count of `2` and a decline count of `0` appear in the count column and the old rows remain intact.
5. In the live script, open **Deploy → Manage deployments**, edit the existing Web App deployment, choose **New version**, and deploy with the current execution and access settings. Editing that deployment keeps its existing `/exec` URL, so the Vercel webhook setting can stay as it is. [Google Apps Script deployment guide](https://developers.google.com/apps-script/concepts/deployments#edit_a_versioned_deployment)

The Next.js payload keeps the old `Language` count field for compatibility with the previous deployment. The updated script writes the language from `RSVP Language` and the count from `Confirmed Attending Guest Count`. Earlier values in the **Language** column remain as recorded.
