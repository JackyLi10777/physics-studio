// Assemble the trial locally. Read only the pinned source files listed in base.mjs.
import { createHash } from 'node:crypto';
import { readFileSync, mkdirSync, writeFileSync, cpSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { unzipSync } from 'fflate';
import { revision, inputs } from './base.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const runtime = join(root, '.studio');
const digest = data => createHash('sha256').update(data).digest('hex');
function save(name, data) {
  const path = join(runtime, name);
  mkdirSync(dirname(path), {recursive:true});
  writeFileSync(path, data);
}

async function getSources() {
  const files = new Map();
  for (const [name, [hash]] of Object.entries(inputs)) {
    const path = join(runtime, 'base', name);
    if (!existsSync(path)) continue;
    const data = readFileSync(path);
    if (digest(data) === hash) files.set(name, data);
  }
  if (files.size === Object.keys(inputs).length) return files;
  console.log('Preparing DSE Practice (' + revision.slice(0,7) + ') from github.com/syssch/physics …');
  const response = await fetch('https://codeload.github.com/syssch/physics/zip/' + revision,
    {signal:AbortSignal.timeout(45000)});
  if (!response.ok) throw new Error('GitHub returned HTTP ' + response.status + ' for the reference project.');
  const prefix = 'physics-' + revision + '/';
  const zip = unzipSync(new Uint8Array(await response.arrayBuffer()), {
    filter: e => e.name.startsWith(prefix) && Object.hasOwn(inputs, e.name.slice(prefix.length))
  });
  for (const [name,[hash]] of Object.entries(inputs)) {
    const data = zip[prefix + name];
    if (!data || digest(data) !== hash) throw new Error('The reference file did not match: ' + name);
    files.set(name, Buffer.from(data));
    save(join('base', name), data);
  }
  return files;
}

// Each edit gives a 1-based original line number, deletion count and insertion count.
// Reading offsets against the original keeps subsequent changes independent.
function edit(name, text) {
  const old = text.split('\n'), out = [];
  const lines = readFileSync(join(root,'changes',name+'.edit'),'utf8').replaceAll('\r\n','\n').split('\n');
  let pos = 0;
  for (let i=0; i<lines.length-1;) {
    const header = /^@@ (\d+) (\d+) (\d+) @@$/.exec(lines[i++]);
    if (!header) throw new Error('Bad edit header in ' + name + ' at line ' + i);
    const start = Number(header[1])-1, remove = Number(header[2]), add = Number(header[3]);
    out.push(...old.slice(pos,start),...lines.slice(i,i+add));
    pos = start + remove;
    i += add;
  }
  return out.concat(old.slice(pos)).join('\n');
}

export async function prepare() {
  const files = await getSources();
  for (const [name,data] of files) {
    if (name.endsWith('.png')) { save(name,data); continue; }
    let text = data.toString('utf8').replaceAll('\r\n','\n');
    for (const [from,to] of [['syss.edu.hk','students.example'],['singyin.edu.hk','staff.example']]) {
      text = text.replaceAll(from,to).replaceAll(from.toUpperCase(),to.toUpperCase())
        .replaceAll(from.replaceAll('.','\\.'),to.replaceAll('.','\\.'));
    }
    if (/^(?:js\/|css\/|index\.html)/.test(name)) text = text.replace(/\?v=20\d{10}\b/g,'?v=202701022230');
    const expected = inputs[name][1];
    if (expected) {
      text = edit(name,text);
      if (digest(text) !== expected) throw new Error('Unexpected result applying changes to ' + name);
    }
    save(name,text);
  }
  for (const dir of ['js','css']) cpSync(join(root,'studio',dir),join(runtime,dir),{recursive:true});
  cpSync(join(root,'assets'),join(runtime,'js/vendor'),{recursive:true});
  // Keep headings, captions and buttons distinct on engines without variable font support.
  const lettering = {inter:[400,500,600,700], 'plus-jakarta-sans':[700,800], 'jetbrains-mono':[600]};
  for (const [name,weights] of Object.entries(lettering)) {
    for (const weight of weights) {
      const file = name + '-latin-' + weight + '-normal.woff2';
      save('js/vendor/' + file,readFileSync(join(root,'node_modules/@fontsource',name,'files',file)));
    }
  }
  save('js/vendor/purify.min.js',readFileSync(join(root,'node_modules/dompurify/dist/purify.min.js')));
  save('js/config.js',readFileSync(join(root,'trial/config.js')));
  save('js/package.json','{"type":"module","private":true}');
  save('js/vendor/package.json','{"type":"commonjs","private":true}');
  save('functions/package.json','{"type":"commonjs","private":true}');
}
