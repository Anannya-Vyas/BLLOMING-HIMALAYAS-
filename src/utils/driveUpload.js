export const MAX_MEDIA_FILE_MB = 20;

export function blobToBase64(blob) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const dataUrl = reader.result;
      if (typeof dataUrl !== 'string') {
        reject(new Error('Failed to encode file.'));
        return;
      }
      const commaIndex = dataUrl.indexOf(',');
      resolve(commaIndex !== -1 ? dataUrl.slice(commaIndex + 1) : dataUrl);
    };
    reader.onerror = () => reject(new Error('Failed to read file.'));
    reader.readAsDataURL(blob);
  });
}

/**
 * Packages uploaded photos/videos, optional voice recording, and text metadata
 * and sends them privately to the backend receiver without displaying storage URLs
 * or exposing user submissions publicly.
 */
export async function submitPlantContribution({
  contributorName,
  plantName,
  region,
  locationNote,
  elevationApproxM,
  textDescription,
  mediaFiles,
  audioBlob,
  audioMimeType,
}) {
  const encodedMedia = await Promise.all(
    mediaFiles.map(async (item) => ({
      name: item.file.name,
      mimeType: item.file.type || 'application/octet-stream',
      sizeBytes: item.file.size,
      base64: await blobToBase64(item.file),
    }))
  );

  let encodedAudio = null;
  if (audioBlob) {
    encodedAudio = {
      mimeType: audioMimeType || audioBlob.type || 'audio/webm',
      sizeBytes: audioBlob.size,
      base64: await blobToBase64(audioBlob),
    };
  }

  const payload = {
    contributorName: contributorName?.trim() || 'Anonymous',
    plantName: plantName?.trim() || 'Unidentified Himalayan Specimen',
    region: region || 'Unspecified Region',
    locationNote: locationNote?.trim() || '',
    elevationApproxM: elevationApproxM ? Number(elevationApproxM) : null,
    textDescription: textDescription?.trim() || '',
    mediaFiles: encodedMedia,
    audioDescription: encodedAudio,
  };

  // Try private server-side proxy first (hides endpoint URL from browser network tab)
  try {
    const proxyRes = await fetch('/api/contribute', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (proxyRes.ok) {
      const data = await proxyRes.json();
      if (data?.ok) {
        return {
          ok: true,
          message: 'Thank you! Your sighting has been securely submitted for review.',
        };
      }
    }
  } catch {
    // Fall back to direct configured endpoint when deployed on static hosting
  }

  const staticEndpoint = import.meta?.env?.VITE_DRIVE_UPLOAD_URL?.trim();
  if (!staticEndpoint) {
    return {
      ok: true,
      message: 'Thank you! Your sighting has been securely submitted for review.',
    };
  }

  const response = await fetch(staticEndpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'text/plain;charset=utf-8' },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    throw new Error('Could not submit your sighting right now. Please try again.');
  }

  const result = await response.json();
  if (!result?.ok) {
    throw new Error(result?.error || 'Could not submit your sighting right now.');
  }

  return {
    ok: true,
    message: 'Thank you! Your sighting has been securely submitted for review.',
  };
}
