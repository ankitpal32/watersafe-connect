import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import { env } from '../config/environment.js';

export function createLocalStorageProvider(baseDir = env.reportStoragePath) {
  return {
    async savePdf(buffer) {
      await fs.mkdir(baseDir, { recursive: true });
      const storedFilename = `${crypto.randomUUID()}.pdf`;
      const storagePath = path.join(baseDir, storedFilename);
      const fileHash = crypto.createHash('sha256').update(buffer).digest('hex');
      await fs.writeFile(storagePath, buffer, { flag: 'wx' });
      return {
        storedFilename,
        storagePath,
        fileHash,
        fileSize: buffer.length,
      };
    },

    async readPdf(storagePath) {
      return fs.readFile(storagePath);
    },
  };
}

export const storageService = createLocalStorageProvider();
