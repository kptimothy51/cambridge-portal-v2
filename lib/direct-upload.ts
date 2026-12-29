export const MAX_DIRECT_UPLOAD_BYTES = 50 * 1024 * 1024;

export interface DirectUploadResult {
  storageName: string;
  fileName: string;
  contentType: string;
  size: number;
}

export async function uploadFileDirectToSupabase(
  file: File,
  prefix = 'file'
): Promise<DirectUploadResult> {
  if (file.size > MAX_DIRECT_UPLOAD_BYTES) {
    throw new Error('File must be 50 MB or smaller.');
  }

  const contentType =
    file.type ||
    (file.name.toLowerCase().endsWith('.pdf') ? 'application/pdf' : /\.html?$/i.test(file.name) ? 'text/html' : 'application/octet-stream');

  const signRes = await fetch('/api/storage/signed-upload', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      fileName: file.name,
      prefix,
      contentType,
      fileSize: file.size,
    }),
  });

  const signText = await signRes.text();
  let signData: { signedUrl?: string; storageName?: string; path?: string; error?: string } = {};
  try {
    signData = JSON.parse(signText);
  } catch {
    throw new Error(`Upload setup failed (${signRes.status}): ${signText.slice(0, 140)}`);
  }

  if (!signRes.ok || !signData.signedUrl) {
    throw new Error(signData.error || `Upload setup failed (${signRes.status})`);
  }

  const putRes = await fetch(signData.signedUrl, {
    method: 'PUT',
    headers: {
      'Content-Type': contentType,
      'x-upsert': 'true',
    },
    body: file,
  });

  if (!putRes.ok) {
    const errText = await putRes.text().catch(() => '');
    throw new Error(
      `Storage upload failed (${putRes.status})${errText ? ': ' + errText.slice(0, 140) : ''}`
    );
  }

  return {
    storageName: signData.storageName || signData.path || file.name,
    fileName: file.name,
    contentType,
    size: file.size,
  };
}