// Code.gs for e-Meter Ganti

const SHEET_ID = '161Iw4kP-9Eh5lKoyzuKiBQk5QBo02SWwIH-kh4074K0';
const SHEET_NAME = 'Data'; // ganti sesuai tab di Spreadsheet Anda
const DRIVE_FOLDER_ID = 'PASTE_DRIVE_FOLDER_ID';
const OPTIONAL_SECRET = 'SET_A_SECRET_OPTIONAL';

function doPost(e) {
  try {
    const data = JSON.parse(e.postData.contents);

    if (OPTIONAL_SECRET && data.secret !== OPTIONAL_SECRET) {
      return jsonOut({ status: 'error', message: 'Unauthorized' }, 401);
    }

    // Mode khusus: upload foto profil dari modul kamera statis (tanpa tulis ke Sheet)
    if (data.type === 'profile_photo' && data.image_b64) {
      const folder = DriveApp.getFolderById(DRIVE_FOLDER_ID);
      const subFolder = getOrCreateFolder(folder, 'profile-photos');
      const ts = new Date().toISOString().replace(/[:.]/g,'-');
      const url = saveBase64Image(subFolder, data.image_b64, `profile_${ts}`);
      return jsonOut({ status: 'ok', url }, 200);
    }

    const required = ['tanggal','idpel','fotoSebelum_b64','fotoSesudah_b64','fotoBA_b64'];
    for (const k of required) {
      if (!data[k]) return jsonOut({ status: 'error', message: 'Field wajib: ' + k }, 400);
    }

    const folder = DriveApp.getFolderById(DRIVE_FOLDER_ID);
    const subName = `${data.idpel || 'unknown'}_${new Date().toISOString().slice(0,10)}`;
    const subFolder = getOrCreateFolder(folder, subName);

    const urlSebelum = saveBase64Image(subFolder, data.fotoSebelum_b64, makeFileName('sebelum', data));
    const urlSesudah = saveBase64Image(subFolder, data.fotoSesudah_b64, makeFileName('sesudah', data));
    const urlBA = saveBase64Image(subFolder, data.fotoBA_b64, makeFileName('ba', data));

    const ss = SpreadsheetApp.openById(SHEET_ID);
    const sh = ss.getSheetByName(SHEET_NAME) || ss.getSheets()[0];

    const row = [
      data.tanggal,
      data.idpel,
      data.nama || '',
      data.alamat || '',
      data.tarif || '',
      data.daya || '',
      data.nomorBaru || '',
      data.stanCabut || '',
      data.petugas || '',
      urlSebelum,
      urlSesudah,
      urlBA,
      data.latitude || '',
      data.longitude || ''
    ];
    sh.appendRow(row);
    const rowNumber = sh.getLastRow();

    return jsonOut({ status: 'ok', rowNumber, urls: { urlSebelum, urlSesudah, urlBA } }, 200);
  } catch (err) {
    return jsonOut({ status: 'error', message: err.message }, 500);
  }
}

function doGet(e) {
  try {
    const action = e.parameter.action;
    if (action === 'recent') {
      const ss = SpreadsheetApp.openById(SHEET_ID);
      const sh = ss.getSheetByName(SHEET_NAME) || ss.getSheets()[0];
      const lastRow = sh.getLastRow();
      if (lastRow < 2) return jsonOut({ status: 'ok', rows: [] }, 200);

      const last10Start = Math.max(2, lastRow - 9);
      const range = sh.getRange(last10Start, 1, lastRow - last10Start + 1, sh.getLastColumn());
      const values = range.getValues();

      const headers = sh.getRange(1,1,1,sh.getLastColumn()).getValues()[0];
      const rows = values.map(v => {
        const obj = {};
        headers.forEach((h, i) => obj[h] = v[i]);
        return obj;
      }).reverse();

      return jsonOut({ status: 'ok', rows }, 200);
    }
    return jsonOut({ status: 'ok', message: 'e-Meter Ganti API' }, 200);
  } catch (err) {
    return jsonOut({ status: 'error', message: err.message }, 500);
  }
}

function saveBase64Image(folder, base64Data, filename) {
  const blob = Utilities.newBlob(Utilities.base64Decode(base64Data), 'image/jpeg', filename + '.jpg');
  const file = folder.createFile(blob);
  file.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
  return file.getUrl();
}

function getOrCreateFolder(parent, name) {
  const it = parent.getFoldersByName(name);
  return it.hasNext() ? it.next() : parent.createFolder(name);
}

function makeFileName(tag, data) {
  const cleanId = (data.idpel || 'unknown').toString().replace(/[^a-zA-Z0-9_-]/g, '');
  const ts = new Date().toISOString().replace(/[:.]/g,'-');
  return `${cleanId}_${tag}_${ts}`;
}

function jsonOut(obj, code) {
  const out = ContentService.createTextOutput(JSON.stringify(obj));
  out.setMimeType(ContentService.MimeType.JSON);
  return out.setResponseCode(code || 200);
}
