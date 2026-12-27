// Typographie française, appliquée une seule fois sur le HTML construit :
// espace insécable avant : ; ? ! » et après «, apostrophe courbe entre deux lettres.
// Le code, les extraits de console, les attributs et l'adresse des liens ne sont pas touchés.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export function typographie(html) {
  let protege = 0;
  return html.split(/(<[^>]*>)/).map((m) => {
    if (m.startsWith('<')) {
      if (/^<(pre|script|style|code)\b/.test(m)) protege++;
      else if (/^<\/(pre|script|style|code)>/.test(m)) protege--;
      return m;
    }
    if (protege) return m;
    return m.replace(/(\p{L})(?:'|&#39;|&#x27;)(?=\p{L}|$)/gu, '$1’').replace(/ (?=[:;?!»])/g, '\u00a0').replace(/« /g, '«\u00a0');
  }).join('');
}

export default () => ({
  name: 'typographie',
  hooks: { 'astro:build:done': ({ dir }) => {
    const d = fileURLToPath(dir);
    for (const f of fs.readdirSync(d, { recursive: true })) if (f.endsWith('.html')) {
      const p = path.join(d, f);
      fs.writeFileSync(p, typographie(fs.readFileSync(p, 'utf8')));
    }
  } },
});
