// Call this in place of the existing RSVP sheet.appendRow(values) call.
// Keep the same sheet, row values, JSON parser, and webhook response.
function appendRsvpWithGuestCount_(sheet, existingRow, payload, headerRow = 1) {
  const raw = payload["Guest Count"];
  let count = "";
  if (raw !== undefined) {
    count = typeof raw === "number" ? raw
      : typeof raw === "string" && /^\d+$/.test(raw) ? Number(raw) : NaN;
    const status = payload["Participation Status"];
    if (!Number.isSafeInteger(count) ||
        (status === "Participate" ? count < 1 : status !== "Not Participate" || count !== 0)) {
      throw new Error("Invalid RSVP guest count");
    }
  }

  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const usedColumns = sheet.getLastColumn();
    const headers = usedColumns > 0
      ? sheet.getRange(headerRow, 1, 1, usedColumns).getDisplayValues()[0]
      : [];
    const existingIndex = headers.findIndex((header) => header.trim() === "Guest Count");

    let column = existingIndex + 1;
    if (column === 0) {
      column = Math.max(usedColumns, existingRow.length) + 1;
      const gridColumns = sheet.getMaxColumns();
      if (column > gridColumns) sheet.insertColumnsAfter(gridColumns, column - gridColumns);
      sheet.getRange(headerRow, column).setValue("Guest Count");
    }

    // Keep the old column order and treat any formula-looking text as text.
    const row = existingRow.map((value) =>
      typeof value === "string" && value.startsWith("=") ? "'" + value : value);
    while (row.length < column) row.push("");
    row[column - 1] = count;
    sheet.appendRow(row);
    SpreadsheetApp.flush();
  } finally {
    lock.releaseLock();
  }
}
