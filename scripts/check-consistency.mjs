#!/usr/bin/env node
/**
 * Repo-specific consistency checks for the Adobe Spectrum demo.
 * Validates design-system conventions that TypeScript and Vitest do not cover.
 */

import { execSync } from 'node:child_process';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = join(__dirname, '..');

const errors = [];
const warnings = [];

function fail(message) {
  errors.push(message);
}

function warn(message) {
  warnings.push(message);
}

function run(command) {
  return execSync(command, { cwd: root, encoding: 'utf8' }).trim();
}

function getChangedFiles() {
  const eventName = process.env.GITHUB_EVENT_NAME;
  const baseRef = process.env.GITHUB_BASE_REF;

  try {
    if (eventName === 'pull_request' && baseRef) {
      run(`git fetch origin ${baseRef} --depth=1`);
      return run(`git diff --name-only origin/${baseRef}...HEAD`).split('\n').filter(Boolean);
    }

    if (process.env.GITHUB_EVENT_NAME === 'push') {
      return run('git diff --name-only HEAD~1...HEAD').split('\n').filter(Boolean);
    }

    const localBase = run('git merge-base HEAD main 2>/dev/null || git merge-base HEAD origin/main');
    return run(`git diff --name-only ${localBase}...HEAD`).split('\n').filter(Boolean);
  } catch {
    return [];
  }
}

function walkTsxFiles(dir, files = []) {
  for (const entry of readdirSync(dir)) {
    const fullPath = join(dir, entry);
    const stat = statSync(fullPath);
    if (stat.isDirectory()) {
      walkTsxFiles(fullPath, files);
      continue;
    }
    if (entry.endsWith('.tsx') && !entry.endsWith('.test.tsx')) {
      files.push(fullPath);
    }
  }
  return files;
}

function checkNoTrackedDist() {
  try {
    const tracked = run('git ls-files dist');
    if (tracked) {
      fail('Build artifacts under dist/ are tracked in git. Remove them from the repository.');
    }
  } catch {
    // No tracked dist files.
  }
}

function checkCssModulePairing() {
  const srcDir = join(root, 'src');
  const excluded = new Set(['src/main.tsx', 'src/vite-env.d.ts']);

  for (const filePath of walkTsxFiles(srcDir)) {
    const rel = relative(root, filePath).replaceAll('\\', '/');
    if (excluded.has(rel)) {
      continue;
    }

    const cssPath = filePath.replace(/\.tsx$/, '.module.css');
    if (!existsSync(cssPath)) {
      fail(`Missing co-located CSS module for ${rel} (expected ${relative(root, cssPath)})`);
    }
  }
}

function checkFeatureImportPaths() {
  const featuresDir = join(root, 'src/features');
  if (!existsSync(featuresDir)) {
    return;
  }

  for (const entry of readdirSync(featuresDir)) {
    if (!entry.endsWith('.tsx')) {
      continue;
    }

    const content = readFileSync(join(featuresDir, entry), 'utf8');
    const badImports = [
      ...content.matchAll(/from ['"]\.\.\/components\/[^'"]+\/[^'"]+['"]/g),
    ];

    for (const match of badImports) {
      fail(`${entry}: import shared components via ../components/<Name>, not deep paths (${match[0]})`);
    }
  }
}

function checkSpectrumTokens() {
  const hexPattern = /#[0-9a-fA-F]{3,8}\b/g;
  const srcDir = join(root, 'src');

  for (const filePath of walkTsxFiles(srcDir)) {
    const cssPath = filePath.replace(/\.tsx$/, '.module.css');
    if (!existsSync(cssPath)) {
      continue;
    }

    const rel = relative(root, cssPath);
    const content = readFileSync(cssPath, 'utf8');
    const matches = content.match(hexPattern);
    if (matches?.length) {
      fail(`${rel}: use Spectrum CSS variables from src/index.css instead of hardcoded colors (${matches.join(', ')})`);
    }
  }

  for (const entry of readdirSync(join(srcDir, 'features'))) {
    if (!entry.endsWith('.module.css')) {
      continue;
    }
    const filePath = join(srcDir, 'features', entry);
    const content = readFileSync(filePath, 'utf8');
    const matches = content.match(hexPattern);
    if (matches?.length) {
      fail(`src/features/${entry}: use Spectrum CSS variables instead of hardcoded colors (${matches.join(', ')})`);
    }
  }

  const buttonCss = join(srcDir, 'components/Button/Button.module.css');
  if (existsSync(buttonCss)) {
    const content = readFileSync(buttonCss, 'utf8');
    const matches = content.match(hexPattern);
    if (matches?.length) {
      fail(`src/components/Button/Button.module.css: use Spectrum CSS variables instead of hardcoded colors (${matches.join(', ')})`);
    }
  }
}

function extractButtonSurface(content) {
  const propsBlock = content.match(/export type ButtonProps = \{([\s\S]*?)\};/);
  const variant = content.match(/export type ButtonVariant = ([^;]+);/);
  return `${variant?.[1] ?? ''}|${propsBlock?.[1] ?? ''}`.trim();
}

function checkButtonApiContract(changedFiles) {
  const buttonFiles = new Set([
    'src/components/Button/Button.tsx',
    'src/components/Button/index.ts',
  ]);
  const testFile = 'src/components/Button/Button.test.tsx';
  const featureFiles = [
    'src/features/DashboardHeader.tsx',
    'src/features/SettingsForm.tsx',
  ];

  const buttonChanged = changedFiles.some((file) => buttonFiles.has(file));
  if (!buttonChanged) {
    return;
  }

  if (!changedFiles.includes(testFile)) {
    fail('Button API or exports changed but src/components/Button/Button.test.tsx was not updated.');
  }

  const buttonPath = join(root, 'src/components/Button/Button.tsx');
  const currentSurface = extractButtonSurface(readFileSync(buttonPath, 'utf8'));

  let baseSurface = currentSurface;
  try {
    const baseRef = process.env.GITHUB_BASE_REF
      ? `origin/${process.env.GITHUB_BASE_REF}`
      : 'main';
    const baseContent = run(`git show ${baseRef}:src/components/Button/Button.tsx 2>/dev/null || git show origin/main:src/components/Button/Button.tsx`);
    baseSurface = extractButtonSurface(baseContent);
  } catch {
    // First commit or unavailable base; skip consumer check.
    return;
  }

  if (currentSurface !== baseSurface) {
    const untouchedFeatures = featureFiles.filter((file) => !changedFiles.includes(file));
    if (untouchedFeatures.length > 0) {
      fail(
        `Button props/types changed but feature consumers were not updated: ${untouchedFeatures.join(', ')}`,
      );
    }
  }
}

function main() {
  console.log('Running Adobe Spectrum demo consistency checks...\n');

  checkNoTrackedDist();
  checkCssModulePairing();
  checkFeatureImportPaths();
  checkSpectrumTokens();

  const changedFiles = getChangedFiles();
  if (changedFiles.length > 0) {
    console.log(`Changed files in this diff: ${changedFiles.length}\n`);
    checkButtonApiContract(changedFiles);
  } else {
    console.log('No git diff detected; skipping Button API contract checks.\n');
  }

  for (const message of warnings) {
    console.warn(`WARN: ${message}`);
  }

  for (const message of errors) {
    console.error(`ERROR: ${message}`);
  }

  if (errors.length > 0) {
    console.error(`\nConsistency checks failed with ${errors.length} error(s).`);
    process.exit(1);
  }

  console.log('\nAll consistency checks passed.');
}

main();
