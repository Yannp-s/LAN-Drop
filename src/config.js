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

  for (const [name, entries] of Object.entries(interfaces)) {
    for (const entry of entries || []) {
      if (isUsableLanAddress(name, entry)) {
        addresses.push({
          name,
          address: entry.address,
          url: `http://${entry.address}:${port}`,
          priority: getInterfacePriority(name, entry.address)
        });
      }
    }
  }

  return addresses.sort((a, b) => b.priority - a.priority);
}

function isUsableLanAddress(name, entry) {
  if (entry.family !== 'IPv4' || entry.internal) return false;
  if (entry.address.startsWith('127.')) return false;
  if (entry.address.startsWith('169.254.')) return false;
  if (entry.address.startsWith('198.18.')) return false;

  const normalizedName = name.toLowerCase();
  const virtualNames = [
    'virtualbox',
    'vmware',
    'vethernet',
    'default switch',
    'loopback',
    'tailscale',
    'zerotier',
    'docker',
    'wsl'
  ];

  return !virtualNames.some((virtualName) => normalizedName.includes(virtualName));
}

function getInterfacePriority(name, address) {
  const normalizedName = name.toLowerCase();
  let priority = 0;

  if (normalizedName.includes('wlan') || normalizedName.includes('wi-fi') || normalizedName.includes('wifi')) {
    priority += 30;
  }

  if (normalizedName.includes('ethernet') || normalizedName.includes('以太网')) {
    priority += 20;
  }

  if (address.startsWith('192.168.')) priority += 12;
  if (address.startsWith('10.')) priority += 10;
  if (address.startsWith('172.')) priority += 8;

  return priority;
}
