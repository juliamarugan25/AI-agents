/**
 * Marchas → Google Drive + "Tiktok AI Agent" sheet
 *
 * Paste this into the sheet: Extensiones → Apps Script. It runs as you, so the
 * videos go into YOUR Drive and the rows into YOUR sheet. Nobody else gets access.
 *
 * Every time the pipeline creates a video, it POSTs the MP4 (plus cover and kit) here:
 *   - the MP4 is saved in the folder "Marchas · Vídeos TikTok" (all videos together),
 *   - the cover and publishing kit go in its subfolder "Portadas y kits",
 *   - carousels (photo posts): each photo goes in a subfolder named after the post, and the sheet links to it,
 *   - the sheet gets a row. Columns are matched by their header (any order, extra columns are left alone):
 *       Tiktok Video | Link (MP4 in Drive) | Title (TikTok description) | Hashtags | Comentario fijado | Publicar
 * Re-rendering a video replaces its files and updates its row instead of duplicating it.
 *
 * Setup: run setup() once, then Implementar → Nueva implementación → Aplicación web
 * (Ejecutar como: Yo · Quién tiene acceso: Cualquier usuario). Details in README.md.
 */

const SHEET_NAME = 'Sheet1';
const HEADERS = ['Tiktok Video', 'Link', 'Title', 'Hashtags'];
// header text (lower case) → field sent by the pipeline
const FIELDS = { 'tiktok video': 'name', 'link': 'link', 'title': 'caption', 'hashtags': 'hashtags', 'comentario fijado': 'pinned', 'publicar': 'post_time' };
const FOLDER_NAME = 'Marchas · Vídeos TikTok';
const EXTRAS_NAME = 'Portadas y kits';

/** Run once from the editor. Creates the folder and the secret token, then logs both. */
function setup() {
  const props = PropertiesService.getScriptProperties();
  if (!props.getProperty('TOKEN')) props.setProperty('TOKEN', Utilities.getUuid() + Utilities.getUuid().slice(0, 8));
  const folder = getFolder_(props);
  const sheet = getSheet_();
  if (sheet.getLastRow() === 0) sheet.appendRow(HEADERS);
  Logger.log('Carpeta de vídeos: ' + folder.getUrl());
  Logger.log('TOKEN (guárdalo como secreto MARCHAS_DRIVE_TOKEN en GitHub): ' + props.getProperty('TOKEN'));
}

function doPost(e) {
  const props = PropertiesService.getScriptProperties();
  let body;
  try { body = JSON.parse(e.postData.contents); } catch (err) { return json_({ ok: false, error: 'invalid JSON' }); }
  if (!body.token || body.token !== props.getProperty('TOKEN')) return json_({ ok: false, error: 'unauthorized' });
  if (!body.id || !body.title || !Array.isArray(body.files)) return json_({ ok: false, error: 'missing id, title or files' });

  const lock = LockService.getScriptLock();
  lock.waitLock(60000);
  try {
    const folder = getFolder_(props);
    const extras = child_(folder, EXTRAS_NAME);
    const urls = {};
    // carousels: every photo in its own subfolder (named after the post), linked from the sheet
    const slideFolder = body.files.some(function (f) { return f.role === 'slide'; }) ? child_(folder, body.title) : null;
    if (slideFolder) { try { slideFolder.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW); } catch (err) {} urls.slides = slideFolder.getUrl(); }
    body.files.forEach(function (f) {
      const target = f.role === 'video' ? folder : f.role === 'slide' ? slideFolder : extras;
      const old = target.getFilesByName(f.name);
      while (old.hasNext()) old.next().setTrashed(true);
      const file = target.createFile(Utilities.newBlob(Utilities.base64Decode(f.base64), f.mimeType, f.name));
      try { file.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW); } catch (err) { /* domain policy may forbid it */ }
      urls[f.role] = file.getUrl();
    });
    const link = urls.video || urls.slides || folder.getUrl();
    upsertRow_(body.id, { name: body.title, link: link, caption: body.caption || '', hashtags: body.hashtags || '', pinned: body.pinned || '', post_time: body.post_time || '' });
    return json_({ ok: true, link: link, folder: folder.getUrl() });
  } catch (err) {
    return json_({ ok: false, error: String(err) });
  } finally {
    lock.releaseLock();
  }
}

/* ---------- helpers ---------- */

function getSheet_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  return ss.getSheetByName(SHEET_NAME) || ss.getSheets()[0];
}

function getFolder_(props) {
  const id = props.getProperty('FOLDER_ID');
  if (id) { try { return DriveApp.getFolderById(id); } catch (err) { /* deleted: recreate */ } }
  const folder = DriveApp.createFolder(FOLDER_NAME);
  props.setProperty('FOLDER_ID', folder.getId());
  return folder;
}

function child_(parent, name) {
  const it = parent.getFoldersByName(name);
  return it.hasNext() ? it.next() : parent.createFolder(name);
}

// Fills each column whose header is known (see FIELDS). The video id is kept as a note on
// the "Tiktok Video" cell, so re-renders update the same row instead of adding a new one.
function upsertRow_(id, values) {
  const sheet = getSheet_();
  if (sheet.getLastRow() === 0) sheet.appendRow(HEADERS);
  const width = sheet.getLastColumn();
  const headers = sheet.getRange(1, 1, 1, width).getValues()[0].map(function (h) { return String(h).trim().toLowerCase(); });
  const nameCol = Math.max(0, headers.indexOf('tiktok video')) + 1;
  const last = sheet.getLastRow();
  let row = 0;
  if (last >= 2) {
    const notes = sheet.getRange(2, nameCol, last - 1, 1).getNotes();
    for (let i = 0; i < notes.length; i++) if (notes[i][0] === id) { row = i + 2; break; }
  }
  if (!row) { row = last + 1; }
  headers.forEach(function (h, c) {
    const field = FIELDS[h];
    if (field && values[field] !== undefined && values[field] !== '') sheet.getRange(row, c + 1).setValue(values[field]);
  });
  sheet.getRange(row, nameCol).setNote(id);
}

function json_(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}
