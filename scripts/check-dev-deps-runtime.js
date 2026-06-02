const fs = require('fs');
const path = require('path');

function escapeRegExp(string) {
  return string.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

const root = path.resolve(__dirname, '..');
const pkgPath = path.join(root, 'package.json');
if (!fs.existsSync(pkgPath)) {
  console.error('package.json not found');
  process.exit(0);
}
const pkg = require(pkgPath);
const devDeps = Object.keys(pkg.devDependencies || {});
if (devDeps.length === 0) {
  console.log('No devDependencies to check.');
  process.exit(0);
}

const distDir = path.join(root, 'dist');
if (!fs.existsSync(distDir)) {
  console.error('Build output not found at ./dist — cannot verify runtime bundle.');
  process.exit(1);
}

function walk(dir) {
  const results = [];
  const list = fs.readdirSync(dir);
  list.forEach((file) => {
    const full = path.join(dir, file);
    const stat = fs.statSync(full);
    if (stat && stat.isDirectory()) {
      results.push(...walk(full));
    } else {
      results.push(full);
    }
  });
  return results;
}

const files = walk(distDir).filter(f => /\.(js|mjs|cjs|ts|json)$/.test(f));
const offenders = [];

files.forEach((file) => {
  let content = '';
  try {
    content = fs.readFileSync(file, 'utf8');
  } catch (e) {
    return;
  }

  devDeps.forEach((dep) => {
    // match import/require/dynamic import strings like 'dep' "dep" `dep`
    const quotedRegex = new RegExp('["' + "`" + ']' + escapeRegExp(dep) + '["' + "`" + ']');
    if (quotedRegex.test(content)) {
      offenders.push({ file, dep, context: getContext(content, dep) });
      return;
    }
    // also match bare import without quotes (less common in bundles), use word boundary
    const bareRegex = new RegExp('(^|[^a-zA-Z0-9@_/\\-])' + escapeRegExp(dep) + '($|[^a-zA-Z0-9_\\-])');
    if (bareRegex.test(content)) {
      offenders.push({ file, dep, context: getContext(content, dep) });
    }
  });
});

function getContext(content, token, radius = 80) {
  const idx = content.indexOf(token);
  if (idx === -1) return '';
  const start = Math.max(0, idx - radius);
  const end = Math.min(content.length, idx + token.length + radius);
  return content.slice(start, end).replace(/\n/g, ' ');
}

if (offenders.length > 0) {
  console.error('Runtime bundle references devDependencies — build should fail in CI.');
  const grouped = {};
  offenders.forEach(o => {
    grouped[o.dep] = grouped[o.dep] || [];
    grouped[o.dep].push(o.file);
  });
  Object.keys(grouped).forEach(dep => {
    console.error(`\n- ${dep} referenced in:`);
    Array.from(new Set(grouped[dep])).forEach(f => console.error(`  - ${path.relative(root, f)}`));
  });
  console.error('\nFix by ensuring dev-only packages are only imported in development (dynamic import) or moved to devDependencies changes.');
  process.exit(2);
}

console.log('No devDependencies referenced in runtime bundle.');
process.exit(0);
