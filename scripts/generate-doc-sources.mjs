import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');
const PAGES_DIR = path.join(ROOT_DIR, 'src', 'app', 'features', 'components', 'pages');
const OUTPUT_DIR = path.join(ROOT_DIR, 'public', 'doc-sources');

const ALLOWED_EXTENSIONS = new Set(['.html', '.ts', '.scss', '.css']);
const EXT_ORDER = { '.html': 0, '.ts': 1, '.scss': 2, '.css': 3 };
const LANG_MAP = {
  '.html': 'html',
  '.ts': 'typescript',
  '.scss': 'scss',
  '.css': 'css'
};

function isSourceViewerEnabled(envMode) {
  const envFileName = envMode === 'dev' ? 'environment.development.ts' : 'environment.ts';
  const envPath = path.join(ROOT_DIR, 'src', 'environments', envFileName);
  if (!fs.existsSync(envPath)) return false;

  const rawContent = fs.readFileSync(envPath, 'utf8');
  const withoutComments = rawContent
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/\/\/.*$/gm, '');

  return /\benableSourceViewer\s*:\s*true\b/.test(withoutComments);
}

function dedent(code) {
  const lines = code.split('\n');
  let minIndent = Infinity;
  for (const line of lines) {
    if (!line.trim()) continue;
    const match = /^([ \t]*)/.exec(line);
    if (match && match[1].length < minIndent) {
      minIndent = match[1].length;
    }
  }
  if (!Number.isFinite(minIndent) || minIndent === 0) {
    return lines.join('\n').trim();
  }
  return lines
    .map((line) => (line.length >= minIndent ? line.slice(minIndent) : line))
    .join('\n')
    .trim();
}

function stripDocShellHtml(code) {
  const trimmed = code.trim();
  const match = /^<app-component-doc-shell\b[^>]*>([\s\S]*)<\/app-component-doc-shell>$/.exec(trimmed);
  if (!match) return code;
  return dedent(match[1]);
}

function stripDocShellTs(code) {
  return code
    .replace(/^[ \t]*import\s+\{\s*ComponentDocShellComponent\s*\}\s+from\s+['"][^'"]+['"];\s*\n/gm, '')
    .replace(/^[ \t]*ComponentDocShellComponent\s*,?[ \t]*\n/gm, '')
    .replace(/\n{3,}/g, '\n\n')
    .trimEnd();
}

function readDemoSources(dirPath) {
  if (!fs.existsSync(dirPath)) return [];

  const entries = fs.readdirSync(dirPath, { withFileTypes: true });
  return entries
    .filter((entry) => {
      if (!entry.isFile()) return false;
      const ext = path.extname(entry.name).toLowerCase();
      if (!ALLOWED_EXTENSIONS.has(ext)) return false;
      if (entry.name.endsWith('.spec.ts')) return false;
      return true;
    })
    .map((entry) => {
      const fullPath = path.join(dirPath, entry.name);
      const ext = path.extname(entry.name).toLowerCase();
      const rawCode = fs.readFileSync(fullPath, 'utf8');
      let code = rawCode.replace(/\r\n/g, '\n').trimEnd();
      if (ext === '.html') {
        code = stripDocShellHtml(code);
      } else if (ext === '.ts') {
        code = stripDocShellTs(code);
      }
      return {
        name: entry.name,
        language: LANG_MAP[ext] || 'text',
        code,
        _order: EXT_ORDER[ext] ?? 9
      };
    })
    .sort((a, b) => {
      if (a._order !== b._order) return a._order - b._order;
      return a.name.localeCompare(b.name);
    })
    .map(({ _order, ...file }) => file);
}

function generateDocSources() {
  const args = process.argv.slice(2);
  const envArg = args.find((arg) => arg.startsWith('--env='));
  const envMode = envArg ? envArg.split('=')[1] : 'prod';
  const force = args.includes('--force');

  fs.rmSync(OUTPUT_DIR, { recursive: true, force: true });

  if (!force && !isSourceViewerEnabled(envMode)) {
    console.log(
      `Source viewer is disabled (enableSourceViewer !== true in ${envMode} env). Skipping doc-sources generation.`
    );
    return;
  }

  if (!fs.existsSync(PAGES_DIR)) {
    console.log('No component demo pages directory found.');
    return;
  }

  fs.mkdirSync(OUTPUT_DIR, { recursive: true });

  const pageDirs = fs
    .readdirSync(PAGES_DIR, { withFileTypes: true })
    .filter((entry) => entry.isDirectory() && entry.name.endsWith('-page'))
    .map((entry) => entry.name)
    .sort();

  let count = 0;

  for (const dirName of pageDirs) {
    const slug = dirName.slice(0, -'-page'.length);
    const demoFiles = readDemoSources(path.join(PAGES_DIR, dirName));
    if (demoFiles.length === 0) continue;

    const payload = { slug, demo: demoFiles };
    const outputPath = path.join(OUTPUT_DIR, `${slug}.json`);
    fs.writeFileSync(outputPath, JSON.stringify(payload), 'utf8');
    count++;
  }

  console.log(`Generated ${count} demo doc-source JSON files in public/doc-sources/ (${envMode} env)`);
}

generateDocSources();
