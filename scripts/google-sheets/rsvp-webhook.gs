const RSVP_COLUMNS = [
  ["Timestamp", "Submission Timestamp", "Submitted At"],
  ["Guest Name", "Name"],
  ["Participation Status", "Status", "Participation"],
  ["Greetings Message", "Greetings and Wishes", "Greetings & Wishes", "Greetings"],
  ["Language"],
  ["Maximum Invited Guests"],
  ["Confirmed Attending Guest Count", "Guest Count"],
];

function doPost(e) {
  try {
    const payload = JSON.parse(e.postData.contents);
    const name = payload["Guest Name"];
    const status = payload["Participation Status"];
    const wishes = payload["Greetings Message"] ?? "";
    const language = payload["RSVP Language"] ?? payload.Language;
    const maximum = payload["Maximum Invited Guests"];
    const count = payload["Confirmed Attending Guest Count"] ?? payload["Guest Count"] ??
      (status === "Participate" ? 1 : 0);
    const timestamp = payload["Submission Timestamp"] === undefined
      ? new Date() : new Date(payload["Submission Timestamp"]);

    if (typeof name !== "string" || !name.trim() || typeof wishes !== "string" ||
        !["Participate", "Not Participate"].includes(status) ||
        !Number.isSafeInteger(count) || (status === "Participate" ? count < 1 : count !== 0) ||
        (maximum !== undefined && (!Number.isSafeInteger(maximum) || maximum < 1 || count > maximum)) ||
        !Number.isFinite(timestamp.getTime())) {
      return rsvpResponse_(false);
    }

    const properties = PropertiesService.getScriptProperties();
    const spreadsheet = SpreadsheetApp.openById(properties.getProperty("RSVP_SPREADSHEET_ID"));
    const sheet = spreadsheet.getSheetByName(properties.getProperty("RSVP_SHEET_NAME"));
    if (!sheet) throw new Error("RSVP sheet tab not found");
    const headerRow = Number(properties.getProperty("RSVP_HEADER_ROW") || 1);
    if (!Number.isSafeInteger(headerRow) || headerRow < 1) throw new Error("Invalid RSVP header row");

    appendRsvp_(sheet, headerRow, [
      timestamp, name.trim(), status, wishes,
      ["en", "si"].includes(language) ? language : "",
      maximum ?? "", count,
    ]);
    return rsvpResponse_(true);
  } catch {
    console.error("Unable to write RSVP. Check the request and RSVP sheet settings.");
    return rsvpResponse_(false);
  }
}

function appendRsvp_(sheet, headerRow, values) {
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const usedColumns = sheet.getLastColumn();
    const headers = usedColumns
      ? sheet.getRange(headerRow, 1, 1, usedColumns).getDisplayValues()[0]
      : [];
    const normalized = headers.map((header) => header.trim().toLowerCase());
    const newHeaders = [];
    const columns = RSVP_COLUMNS.map((aliases) => {
      for (const alias of aliases) {
        const index = normalized.indexOf(alias.toLowerCase());
        if (index >= 0) return index;
      }
      newHeaders.push(aliases[0]);
      return usedColumns + newHeaders.length - 1;
    });

    const width = usedColumns + newHeaders.length;
    const gridColumns = sheet.getMaxColumns();
    if (width > gridColumns) sheet.insertColumnsAfter(gridColumns, width - gridColumns);
    if (newHeaders.length) {
      sheet.getRange(headerRow, usedColumns + 1, 1, newHeaders.length).setValues([newHeaders]);
    }

    const row = Array(width).fill("");
    columns.forEach((column, index) => {
      const value = values[index];
      row[column] = typeof value === "string" && value.startsWith("=") ? "'" + value : value;
    });
    // Extend a full sheet without overwriting any existing rows.
    const nextRow = Math.max(sheet.getLastRow(), headerRow) + 1;
    if (nextRow > sheet.getMaxRows()) sheet.insertRowsAfter(sheet.getMaxRows(), nextRow - sheet.getMaxRows());
    sheet.getRange(nextRow, 1, 1, width).setValues([row]);
    SpreadsheetApp.flush();
  } finally {
    lock.releaseLock();
  }
}

function rsvpResponse_(success) {
  return ContentService.createTextOutput(JSON.stringify({ success }))
    .setMimeType(ContentService.MimeType.JSON);
}
