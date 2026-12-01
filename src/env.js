import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');

/**
 * Load environment variables from .env and mis-render-homework.env if present.
 * Existing process.env variables (such as Render dashboard secrets) take precedence.
 */
export function loadEnv() {
  const candidates = ['.env', 'mis-render-homework.env'];
  for (const filename of candidates) {
    const filePath = path.join(rootDir, filename);
    if (fs.existsSync(filePath)) {
      dotenv.config({ path: filePath, override: false });
    }
  }
}

export function getRootDir() {
  return rootDir;
}
