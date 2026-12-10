import fs from 'node:fs/promises';
import path from 'node:path';

export async function safeDeleteFile(url) {
  if (!url || !url.startsWith('/uploads/')) return;
  const filename = path.basename(url);
  try { await fs.unlink(path.resolve('uploads', filename)); } catch {}
}

export function fileToRecord(file) {
  return {
    originalName: file.originalname,
    url: `/uploads/${file.filename}`,
    mimetype: file.mimetype
  };
}
