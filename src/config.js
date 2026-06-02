import os from 'node:os';
import path from 'node:path';

const DEFAULT_PORT = 4545;
const DEFAULT_MAX_FILE_SIZE = 8 * 1024 * 1024 * 1024;

export function getConfig(env = process.env) {
  const port = Number.parseInt(env.PORT || '', 10) || DEFAULT_PORT;
  const host = env.HOST || '0.0.0.0';
  const storageDir = path.resolve(env.LAN_DROP_DIR || path.join(process.cwd(), 'received'));
  const maxFileSize = Number.parseInt(env.MAX_FILE_SIZE || '', 10) || DEFAULT_MAX_FILE_SIZE;

  return { host, port, storageDir, maxFileSize };
}

export function getLanAddresses(port) {
  const addresses = [];
  const interfaces = os.networkInterfaces();

  for (const entries of Object.values(interfaces)) {
    for (const entry of entries || []) {
      if (entry.family === 'IPv4' && !entry.internal) {
        addresses.push(`http://${entry.address}:${port}`);
      }
    }
  }

  return addresses;
}
