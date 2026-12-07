#!/usr/bin/env node
// Builds a privately tailored copy of the résumé PDF for sending with applications.
// The extra line (for example location and availability) is read from an untracked file and is
// never written to the repository, the public build or the deployed site.
//
//   .private/resume-private.txt   first non-comment line is the extra line
//   output                        .private/resume/sabarish-krishnamoorthi-resume-private.pdf
import { readFileSync, existsSync, rmSync, mkdirSync, copyFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { join } from 'node:path';

const SOURCE = '.private/resume-private.txt';
const BUILD = '.private/build';
const OUT_DIR = '.private/resume';
const OUT = join(OUT_DIR, 'sabarish-krishnamoorthi-resume-private.pdf');

if (!existsSync(SOURCE)) {
  console.error(`Missing ${SOURCE}. Create it with one line of text for the private copy.`);
  process.exit(1);
}
const line = readFileSync(SOURCE, 'utf8')
  .split(/\r?\n/)
  .map((l) => l.trim())
  .find((l) => l && !l.startsWith('#'));
if (!line) {
  console.error(`${SOURCE} has no usable line.`);
  process.exit(1);
}

const env = { ...process.env, RESUME_PRIVATE_LINE: line };
try {
  execFileSync('npx', ['astro', 'build', '--outDir', BUILD], { stdio: 'ignore', env });
  execFileSync('node', ['scripts/build-resume-pdf.mjs', BUILD], { stdio: 'inherit', env });
  mkdirSync(OUT_DIR, { recursive: true });
  copyFileSync(join(BUILD, 'resume', 'sabarish-krishnamoorthi-resume.pdf'), OUT);
  console.log(`private résumé written: ${OUT}`);
} finally {
  // The intermediate site build contains the private line; never leave it on disk.
  rmSync(BUILD, { recursive: true, force: true });
}
