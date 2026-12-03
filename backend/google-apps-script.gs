/**
 * Google Apps Script untuk sinkronisasi otomatis data pemain GAMIFORA ke Google Spreadsheet.
 *
 * Cara pasang:
 * 1. Buka Google Spreadsheet GAMIFORA.
 * 2. Klik menu Extensions -> Apps Script.
 * 3. Hapus kode default, tempel seluruh isi file ini, lalu klik Save.
 * 4. Klik Deploy -> New deployment -> pilih jenis "Web app".
 *    - Execute as: Me
 *    - Who has access: Anyone
 * 5. Salin Web app URL yang muncul, lalu masukkan ke file .env.local / Vercel Environment Variable:
 *    VITE_SPREADSHEET_WEBHOOK_URL=<URL Web App>
 */

const SHEET_NAME = 'Data Pemain GAMIFORA';
const HEADERS = ['Login', 'Nama Akun', 'Level Permainan', 'XP yang Diperoleh', 'Waktu Update'];

function getOrCreateSheet_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = ss.getSheetByName(SHEET_NAME);
  if (!sheet) {
    sheet = ss.getSheets()[0];
    sheet.setName(SHEET_NAME);
  }
  if (sheet.getLastRow() === 0) {
    sheet.appendRow(HEADERS);
    const headerRange = sheet.getRange(1, 1, 1, HEADERS.length);
    headerRange.setFontWeight('bold');
    headerRange.setBackground('#1f4d1f');
    headerRange.setFontColor('#fff7dc');
    sheet.setFrozenRows(1);
  }
  return sheet;
}

function doPost(e) {
  try {
    const raw = e && e.postData && e.postData.contents ? e.postData.contents : '{}';
    const data = JSON.parse(raw);

    const login = String(data.login || '').trim().toLowerCase();
    if (!login) {
      return ContentService.createTextOutput(
        JSON.stringify({ ok: false, error: 'Missing login field' })
      ).setMimeType(ContentService.MimeType.JSON);
    }

    const namaAkun = String(data.nama_akun || '').trim();
    const levelPermainan = String(data.level_permainan || 'Level 1').trim();
    const xpDiperoleh = Number(data.xp_diperoleh) || 0;
    const waktuUpdate =
      String(data.waktu_update || '').trim() ||
      Utilities.formatDate(new Date(), 'Asia/Jakarta', 'dd/MM/yyyy HH:mm');

    const sheet = getOrCreateSheet_();
    const lastRow = sheet.getLastRow();
    let targetRow = -1;

    if (lastRow > 1) {
      const logins = sheet.getRange(2, 1, lastRow - 1, 1).getValues();
      for (let i = 0; i < logins.length; i++) {
        if (String(logins[i][0]).trim().toLowerCase() === login) {
          targetRow = i + 2;
          break;
        }
      }
    }

    const rowValues = [login, namaAkun, levelPermainan, xpDiperoleh, waktuUpdate];
    if (targetRow > 0) {
      sheet.getRange(targetRow, 1, 1, rowValues.length).setValues([rowValues]);
    } else {
      sheet.appendRow(rowValues);
    }

    return ContentService.createTextOutput(
      JSON.stringify({ ok: true, login: login })
    ).setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService.createTextOutput(
      JSON.stringify({ ok: false, error: String(err) })
    ).setMimeType(ContentService.MimeType.JSON);
  }
}

function doGet() {
  const sheet = getOrCreateSheet_();
  const rows = sheet.getDataRange().getValues();
  return ContentService.createTextOutput(
    JSON.stringify({ ok: true, count: Math.max(0, rows.length - 1) })
  ).setMimeType(ContentService.MimeType.JSON);
}
