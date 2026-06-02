import fs from 'node:fs';
import path from 'node:path';
import { pipeline } from 'node:stream/promises';

const RESERVED_WINDOWS_NAMES = /^(con|prn|aux|nul|com[1-9]|lpt[1-9])$/i;

export function sanitizeFileName(name) {
  const baseName = String(name || 'file').split(/[\\/]+/).pop();
  const cleaned = baseName
    .normalize('NFKC')
    .replace(/[<>:"/\\|?*\u0000-\u001F]/g, '_')
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/^\.+$/, 'file');

  const fallback = cleaned || 'file';
  const parsed = path.parse(fallback);
  const stem = RESERVED_WINDOWS_NAMES.test(parsed.name) ? `${parsed.name}_file` : parsed.name;
  return `${stem}${parsed.ext}`.slice(0, 180);
}

export async function ensureDir(dir) {
  await fs.promises.mkdir(dir, { recursive: true });
}

export async function uniqueFilePath(dir, originalName) {
  const safeName = sanitizeFileName(originalName);
  const parsed = path.parse(safeName);
  let candidate = path.join(dir, safeName);
  let index = 1;

  while (await exists(candidate)) {
    candidate = path.join(dir, `${parsed.name}-${index}${parsed.ext}`);
    index += 1;
  }

  return candidate;
}

export async function saveUpload(dir, part) {
  await ensureDir(dir);
  const targetPath = await uniqueFilePath(dir, part.filename);
  await pipeline(part.file, fs.createWriteStream(targetPath, { flags: 'wx' }));
  const stat = await fs.promises.stat(targetPath);

  return {
    name: path.basename(targetPath),
    size: stat.size,
    uploadedAt: stat.mtime.toISOString()
  };
}

export async function listFiles(dir) {
  await ensureDir(dir);
  const entries = await fs.promises.readdir(dir, { withFileTypes: true });
  const files = [];

  for (const entry of entries) {
    if (!entry.isFile()) continue;
    const fullPath = path.join(dir, entry.name);
    const stat = await fs.promises.stat(fullPath);
    files.push({
      name: entry.name,
      size: stat.size,
      uploadedAt: stat.mtime.toISOString()
    });
  }

  return files.sort((a, b) => new Date(b.uploadedAt) - new Date(a.uploadedAt));
}

async function exists(filePath) {
  try {
    await fs.promises.access(filePath);
    return true;
  } catch {
    return false;
  }
}
