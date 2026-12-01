import fs from 'node:fs';
import path from 'node:path';
import { getRootDir } from './env.js';

let cachedResume = null;

/**
 * Load structured CV/resume data from data/resume.json.
 */
export function getResumeData() {
  if (!cachedResume) {
    const resumePath = path.join(getRootDir(), 'data', 'resume.json');
    const raw = fs.readFileSync(resumePath, 'utf8');
    cachedResume = JSON.parse(raw);
  }
  return cachedResume;
}
