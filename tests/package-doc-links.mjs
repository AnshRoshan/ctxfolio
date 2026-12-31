// Development-only: check unpacked npm documentation, never install, fetch or publish.
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const docs = ['README.md', 'INSTALL.md'];
const sourceOnly = new Set(['docs/README.md', 'docs/brownfield-first-run.md',
  'docs/packet-host-adoption.md', 'context/testing.md', 'context/evals/routing-result.json',
  'context/evals/cold-start-reader.json', 'context/evals/cold-start-grades.json', 'web/src/art/folio.webp']);
const repo = 'AnshRoshan/ctxfolio';
const here = fileURLToPath(import.meta.url);
const git = (root, ...args) => execFileSync('git', ['-C', root, ...args],
  { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });
function packageFile(root, name) {
  let file = root;
  for (const component of name.split('/')) {
    file = path.join(file, component);
    const stat = fs.lstatSync(file, { throwIfNoEntry: false });
    if (!stat) return false;
    if (stat.isSymbolicLink()) throw Error(`unexpected package symlink: ${name}`);
  }
  return fs.statSync(file).isFile();
}

// The two entry documents use ordinary inline Markdown destinations and quoted HTML
// href/src. Ignore code examples and external URLs; this is not a Markdown renderer.
function mapLinks(text, map) {
  let fence = '';
  return text.split('\n').map(line => {
    const marker = line.match(/^ {0,3}(`{3,}|~{3,})(.*)$/);
    if (fence) {
      if (marker && marker[1][0] === fence[0] && marker[1].length >= fence.length && !marker[2].trim()) fence = '';
      return line;
    }
    if (marker) { fence = marker[1]; return line; }
    return line.replace(/(`+)([^\n]*?)\1|\]\(([^\s)]+)\)|<(?:a|img)\b[^>]*>/gi,
      (match, tick, code, dest) => {
        if (tick) return match;
        if (dest !== undefined) return '](' + map(dest) + ')';
        return match.replace(/\b(href|src)=(["'])([^"']*)\2/gi,
          (_, attr, quote, href) => attr + '=' + quote + map(href) + quote);
      });
  }).join('\n');
}

export function inspectPackageDocs(directory, source) {
  const root = fs.realpathSync(directory);
  if (fs.existsSync(path.join(root, '.git'))) throw Error('pass the unpacked npm package, not a source checkout');
  const missing = [], outputs = new Map();
  for (const name of docs) {
    if (!packageFile(root, name)) throw Error(`missing package entry document: ${name}`);
    const input = fs.readFileSync(path.join(root, name), 'utf8');
    if (source && input !== git(source.root, 'show', source.sha + ':' + name))
      throw Error(`package document differs from tagged source: ${name}`);
    const output = mapLinks(input, href => {
      if (!href || /^(?:#|https?:\/\/|mailto:)/i.test(href)) return href;
      const [, raw, suffix] = href.match(/^([^?#]*)(.*)$/);
      if (!/^(?:\.\/)?[\w.-]+(?:\/[\w.-]+)*$/.test(raw) || raw.split('/').includes('..'))
        throw Error(`unsupported package-relative path in ${name}: ${href}`);
      const file = raw.replace(/^\.\//, '');
      if (packageFile(root, file)) return href;
      missing.push({ name, file });
      if (!source) return href;
      if (!sourceOnly.has(file) || !/^100(?:644|755) blob /.test(git(source.root, 'ls-tree', source.sha, '--', file)))
        throw Error(`not an approved source file at the release revision: ${file}`);
      const base = file === 'web/src/art/folio.webp'
        ? `https://raw.githubusercontent.com/${repo}/${source.sha}/`
        : `https://github.com/${repo}/blob/${source.sha}/`;
      return base + file + suffix;
    });
    outputs.set(name, output);
  }
  return { missing, outputs };
}

function releaseSource(root, tag, directory) {
  if (!/^v\d+\.\d+\.\d+$/.test(tag)) throw Error('expected an explicit source release tag (vX.Y.Z)');
  const sha = git(root, 'rev-parse', '--verify', 'refs/tags/' + tag + '^{commit}').trim();
  if (!/^[0-9a-f]{40}$/.test(sha) || sha !== git(root, 'rev-parse', 'HEAD').trim()) throw Error('release tag must identify this checkout');
  const manifest = JSON.parse(git(root, 'show', sha + ':package.json'));
  if (!packageFile(directory, 'package.json')) throw Error('missing package.json');
  const packed = JSON.parse(fs.readFileSync(path.join(directory, 'package.json'), 'utf8'));
  if (manifest.name !== 'ctxfolio' || manifest.name !== packed.name || manifest.version !== packed.version)
    throw Error('package name/version differs from tagged project');
  const readme = git(root, 'show', sha + ':README.md');
  const mapped = readme.split('\n').some(line => {
    const [, cli, pkg, ref] = line.split('|').map(cell => cell.trim());
    return ref === tag && 'v' + cli === tag && pkg === manifest.version;
  });
  if (!mapped) throw Error('tag/package version pair is absent from release mapping');
  return { root, sha };
}

if (process.argv[1] && path.resolve(process.argv[1]) === here) {
  try {
    const [directory, ...rest] = process.argv.slice(2);
    if (!directory || (rest.length && (rest.length !== 4 || rest[0] !== '--public-source-tag' || rest[2] !== '--stage-docs')))
      throw Error('usage: node tests/package-doc-links.mjs <unpacked-package> [--public-source-tag vX.Y.Z --stage-docs <new-directory>]');
    const source = rest.length ? releaseSource(path.resolve(path.dirname(here), '..'), rest[1], directory) : undefined;
    const { missing, outputs } = inspectPackageDocs(directory, source);
    const count = new Set(missing.map(m => m.file)).size;
    if (!source && missing.length)
      throw Error(missing.map(m => m.name + ': ' + m.file).join('\n') + `\n${missing.length} missing package references (${count} distinct files)`);
    if (source) {
      // No in-place edits, no new package payload, and no overwriting an existing location.
      const out = path.join(fs.realpathSync(path.dirname(path.resolve(rest[3]))), path.basename(rest[3]));
      for (const parent of [fs.realpathSync(directory), fs.realpathSync(source.root)]) {
        const rel = path.relative(parent, out);
        if (!rel || (rel !== '..' && !rel.startsWith('..' + path.sep) && !path.isAbsolute(rel)))
          throw Error('stage documents outside the package and source checkout');
      }
      fs.mkdirSync(out);
      for (const [name, content] of outputs) fs.writeFileSync(path.join(out, name), content, { flag: 'wx' });
      console.log(`Prepared two documents; ${missing.length} references to ${count} source files pinned to ${source.sha}.`);
    } else console.log('README and INSTALL package-relative file links resolve.');
  } catch (e) { console.error(e.message); process.exitCode = 1; }
}
