/**
 * Google Apps Script Web App for Blooming Himalayas
 * -------------------------------------------------
 * Stores visitor-donated plant photos, videos, voice descriptions, and metadata.json
 * directly inside your designated Google Drive folder — no database required.
 *
 * If TARGET_FOLDER_ID is provided (from your Drive folder URL:
 * https://drive.google.com/drive/folders/<TARGET_FOLDER_ID>),
 * all submissions are saved inside that exact folder.
 * Otherwise, it creates/uses "Blooming Himalayas Contributions" in My Drive.
 */

var TARGET_FOLDER_ID = '';
var FALLBACK_FOLDER_NAME = 'Blooming Himalayas Contributions';
var MAX_FILE_SIZE_BYTES = 25 * 1024 * 1024; // 25 MB per file safety limit

function getTargetFolder_() {
  if (TARGET_FOLDER_ID && String(TARGET_FOLDER_ID).trim() !== '') {
    return DriveApp.getFolderById(String(TARGET_FOLDER_ID).trim());
  }
  var root = DriveApp.getRootFolder();
  var folders = root.getFoldersByName(FALLBACK_FOLDER_NAME);
  return folders.hasNext() ? folders.next() : root.createFolder(FALLBACK_FOLDER_NAME);
}

function sanitizeName_(str) {
  return (
    String(str || 'Untitled')
      .replace(/[^a-zA-Z0-9 _-]/g, '')
      .trim()
      .slice(0, 60) || 'Specimen'
  );
}

function getExt_(filename, mimeType) {
  if (filename && filename.indexOf('.') !== -1) {
    return '.' + filename.split('.').pop().toLowerCase().replace(/[^a-z0-9]/g, '');
  }
  if (mimeType && mimeType.indexOf('/') !== -1) {
    return '.' + mimeType.split('/')[1].split(';')[0];
  }
  return '';
}

function jsonResponse_(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}

function doPost(e) {
  try {
    if (!e || !e.postData || !e.postData.contents) {
      return jsonResponse_({ ok: false, error: 'Empty request body.' });
    }

    var payload = JSON.parse(e.postData.contents);
    var parentFolder = getTargetFolder_();

    var timestamp = Utilities.formatDate(new Date(), Session.getScriptTimeZone(), 'yyyy-MM-dd_HH-mm-ss');
    var plantLabel = sanitizeName_(payload.plantName || 'Unknown_Plant');
    var submissionFolder = parentFolder.createFolder(timestamp + ' - ' + plantLabel);

    var savedFiles = [];

    // Save uploaded photos and videos
    var mediaItems = Array.isArray(payload.mediaFiles) ? payload.mediaFiles : [];
    for (var i = 0; i < mediaItems.length; i++) {
      var item = mediaItems[i];
      if (!item || !item.base64 || !item.mimeType) continue;

      var bytes = Utilities.base64Decode(item.base64);
      if (bytes.length > MAX_FILE_SIZE_BYTES) {
        throw new Error('File "' + item.name + '" exceeds the 25 MB limit.');
      }

      var baseName = sanitizeName_(String(item.name || 'media').replace(/\.[^/.]+$/, ''));
      var blob = Utilities.newBlob(bytes, item.mimeType, baseName + getExt_(item.name, item.mimeType));
      var file = submissionFolder.createFile(blob);
      savedFiles.push({ name: file.getName(), id: file.getId(), type: item.mimeType });
    }

    // Save recorded voice description if provided
    if (payload.audioDescription && payload.audioDescription.base64) {
      var audioBytes = Utilities.base64Decode(payload.audioDescription.base64);
      var audioMime = payload.audioDescription.mimeType || 'audio/webm';
      var audioExt =
        audioMime.indexOf('mp4') !== -1 ? '.m4a' : audioMime.indexOf('ogg') !== -1 ? '.ogg' : '.webm';
      var audioBlob = Utilities.newBlob(audioBytes, audioMime, 'voice_description' + audioExt);
      var audioFile = submissionFolder.createFile(audioBlob);
      savedFiles.push({ name: audioFile.getName(), id: audioFile.getId(), type: audioMime });
    }

    // Save metadata JSON inside the submission subfolder
    var metadata = {
      submittedAt: new Date().toISOString(),
      contributorName: payload.contributorName || 'Anonymous',
      plantName: payload.plantName || '',
      region: payload.region || '',
      locationNote: payload.locationNote || '',
      elevationApproxM: payload.elevationApproxM || null,
      textDescription: payload.textDescription || '',
      hasAudioDescription: Boolean(payload.audioDescription && payload.audioDescription.base64),
      dataQuality: 'Community Contributed (Unverified)',
      savedFiles: savedFiles,
    };

    submissionFolder.createFile(
      'metadata.json',
      JSON.stringify(metadata, null, 2),
      MimeType.PLAIN_TEXT
    );

    return jsonResponse_({
      ok: true,
      folderName: submissionFolder.getName(),
      folderId: submissionFolder.getId(),
      folderUrl: submissionFolder.getUrl(),
      fileCount: savedFiles.length,
    });
  } catch (err) {
    return jsonResponse_({
      ok: false,
      error: err && err.message ? err.message : String(err),
    });
  }
}

function doGet() {
  return jsonResponse_({
    ok: true,
    service: 'Blooming Himalayas Google Drive Contribution Endpoint',
  });
}
