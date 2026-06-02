#!/usr/bin/env node
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import Fastify from 'fastify';
import multipart from '@fastify/multipart';
import staticFiles from '@fastify/static';
import mime from 'mime-types';
import qrcode from 'qrcode-terminal';
import { getConfig, getLanAddresses } from './config.js';
import { listFiles, saveUpload, sanitizeFileName } from './file-store.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const publicDir = path.join(__dirname, '..', 'public');

export function buildApp(config = getConfig()) {
  const app = Fastify({ logger: true, bodyLimit: config.maxFileSize });

  app.register(staticFiles, {
    root: publicDir,
    prefix: '/'
  });

  app.register(multipart, {
    limits: {
      fileSize: config.maxFileSize,
      files: 1
    }
  });

  app.get('/api/files', async () => {
    return { files: await listFiles(config.storageDir) };
  });

  app.post('/api/upload', async (request, reply) => {
    const part = await request.file();
    if (!part) {
      return reply.code(400).send({ error: 'No file was uploaded.' });
    }

    const saved = await saveUpload(config.storageDir, part);
    return reply.code(201).send({ file: saved });
  });

  app.get('/download/:name', async (request, reply) => {
    const name = sanitizeFileName(request.params.name);
    const filePath = path.join(config.storageDir, name);
    const contentType = mime.lookup(filePath) || 'application/octet-stream';

    return reply
      .type(contentType)
      .header('Content-Disposition', `attachment; filename="${encodeURIComponent(name)}"`)
      .sendFile(name, config.storageDir);
  });
  return app;
}

async function main() {
  const config = getConfig();
  const app = buildApp(config);

  await app.listen({ host: config.host, port: config.port });

  const addresses = getLanAddresses(config.port);
  const preferred = addresses[0]?.url || `http://localhost:${config.port}`;

  console.log('\nLAN Drop is ready.');
  console.log(`Open on this computer: http://localhost:${config.port}`);
  if (addresses.length > 0) {
    console.log(`Recommended phone address: ${preferred}`);
    for (const item of addresses) {
      console.log(`Open on another device: ${item.url}  (${item.name})`);
    }
  } else {
    console.log('No usable LAN address was detected. Check Wi-Fi, hotspot, or firewall settings.');
  }
  console.log('If another device cannot open it, allow Node.js through Windows Firewall for private networks.');
  console.log(`Files are saved to: ${config.storageDir}\n`);
  qrcode.generate(preferred, { small: true });
}

if (fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  main().catch((error) => {
    console.error(error);
    process.exit(1);
  });
}
