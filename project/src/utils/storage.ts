import { put } from '@vercel/blob';

const BLOB_TOKEN = import.meta.env.VITE_BLOB_READ_WRITE_TOKEN as string | undefined;

export async function uploadImage(file: File): Promise<string> {
  if (!BLOB_TOKEN) {
    throw new Error(
      'Missing VITE_BLOB_READ_WRITE_TOKEN. Set a valid read-write token in .env and restart the dev server.'
    );
  }

  const timestamp = Date.now();
  const filename = `memory-game/${timestamp}-${file.name}`;

  try {
    const blob = await put(filename, file, {
      access: 'public',
      token: BLOB_TOKEN,
    });
    return blob.url;
  } catch (err: any) {
    const message = typeof err?.message === 'string' ? err.message : 'Unknown upload error';
    if (err?.name === 'BlobAccessError' || /Access denied/i.test(message) || /403/.test(message)) {
      throw new Error(
        'Access denied uploading image. Verify VITE_BLOB_READ_WRITE_TOKEN is a valid read-write token (not placeholder) and restart the dev server.'
      );
    }
    throw new Error(`Image upload failed: ${message}`);
  }
}

export function validateImageAspectRatio(file: File): Promise<boolean> {
  return new Promise((resolve) => {
    const img = new Image();
    const objectUrl = URL.createObjectURL(file);

    img.onload = () => {
      const isSquare = Math.abs(img.width - img.height) < 10;
      URL.revokeObjectURL(objectUrl);
      resolve(isSquare);
    };

    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      resolve(false);
    };

    img.src = objectUrl;
  });
}
