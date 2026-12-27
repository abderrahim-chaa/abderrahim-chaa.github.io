// Contrôle du site construit (dossier dist). Lancer : npm run build && npm test
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { typographie } from '../typographie.mjs';

const D = path.resolve('dist');
const pages = ['', 'projets', 'projets/break-the-code', 'projets/last-stop', 'projets/jarvis', 'projets/frametech', 'projets/blackjack', 'projets/dominion', 'passions', 'parcours', 'portfolio-apprentissage', 'contact'];
const lire = (p) => fs.readFileSync(path.join(D, p, 'index.html'), 'utf8');
const toutes = () => [...pages.map((p) => [`/${p}${p && '/'}`, lire(p)]), ['/404', fs.readFileSync(path.join(D, '404.html'), 'utf8')]];
const attr = (html, balise, nom) => [...html.matchAll(new RegExp(`<${balise}\\b[^>]*?\\s${nom}="([^"]*)"`, 'g'))].map((m) => m[1]);
const texte = (html) => html.replace(/<(script|style)[\s\S]*?<\/\1>/g, ' ').replace(/<[^>]+>/g, ' ').replace(/&#39;|&#x27;|’/g, "'").replace(/\s+/g, ' ');

test('chaque page existe, avec un seul h1, un titre et une description', () => {
  const titres = new Set();
  for (const [url, h] of toutes()) {
    assert.equal((h.match(/<h1\b/g) || []).length, 1, `h1 de ${url}`);
    const t = h.match(/<title>([^<]+)<\/title>/)?.[1];
    assert.ok(t && !titres.has(t), `titre absent ou répété sur ${url}`); titres.add(t);
    assert.ok(/<meta name="description" content="[^"]{20,}"/.test(h), `description de ${url}`);
    assert.ok(h.includes('<html lang="fr"'), `langue de ${url}`);
  }
});

test('chaque lien et chaque ancre interne mène quelque part', () => {
  const ids = Object.fromEntries(toutes().map(([u, h]) => [u, new Set([...h.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]))]));
  for (const [url, h] of toutes()) for (const href of attr(h, 'a', 'href')) {
    if (/^(https:|mailto:)/.test(href)) continue;
    const u = new URL(href, 'http://x' + url);
    if (/\.\w+$/.test(u.pathname)) { assert.ok(fs.existsSync(path.join(D, u.pathname)), `${url} : ${href}`); continue; }
    assert.ok(ids[u.pathname], `${url} : page inconnue ${href}`);
    if (u.hash) assert.ok(ids[u.pathname].has(decodeURIComponent(u.hash.slice(1))), `${url} : ancre inconnue ${href}`);
  }
});

test('les images ont un texte alternatif et existent', () => {
  for (const [url, h] of toutes()) for (const [img] of h.matchAll(/<img\b[^>]*>/g)) {
    assert.match(img, /\salt(=|\s|>)/, `alt manquant sur ${url} : ${img.slice(0, 120)}`);
    const src = img.match(/\ssrc="([^"]+)"/)[1];
    assert.ok(fs.existsSync(path.join(D, src)), `${url} : ${src}`);
  }
});

test("rien n'est chargé depuis un autre site", () => {
  for (const [url, h] of toutes()) {
    const src = [...attr(h, 'script', 'src'), ...attr(h, 'img', 'src'), ...attr(h, 'iframe', 'src'), ...[...h.matchAll(/<link\b[^>]*rel="(?:stylesheet|preload|icon|modulepreload)"[^>]*>/g)].flatMap((m) => [m[0].match(/href="([^"]+)"/)[1]])];
    for (const s of src) assert.ok(s.startsWith('/') && !s.startsWith('//'), `${url} : ${s}`);
  }
  for (const f of fs.readdirSync(D, { recursive: true }).filter((f) => f.endsWith('.css'))) assert.doesNotMatch(fs.readFileSync(path.join(D, f), 'utf8'), /url\(["']?(https?:)?\/\//, f);
});

test('chaque grande fiche a ses parties et une preuve légendée', () => {
  for (const p of pages.filter((p) => p.startsWith('projets/'))) {
    const t = texte(lire(p));
    for (const titre of ['Le point de départ', "Ce que j'ai fait", 'Les résultats', 'Ce qui a résisté', "La place de l'IA", "Ce que j'ai appris", 'Les compétences travaillées', 'Ce que je veux apprendre ensuite']) assert.ok(t.includes(titre), `${p} : ${titre}`);
    assert.ok(/<figure[\s\S]*?<figcaption/.test(lire(p)), `${p} : preuve`);
  }
});

test("le portfolio d'apprentissage a 11 éléments, chacun avec sa trace", () => {
  const blocs = lire('portfolio-apprentissage').match(/<article id="c[234]-[\s\S]*?<\/article>/g);
  assert.equal(blocs.length, 11);
  for (const b of blocs) assert.match(b, /class="trace"[^>]*>\s*<a[^>]+href="\/projets\//);
});

test('aucun texte provisoire', () => {
  for (const [url, h] of toutes()) assert.doesNotMatch(texte(h), /à fournir|à compléter|lorem|TODO|maquette de travail/i, url);
});

test('typographie : les signes doubles ne partent pas à la ligne, le code reste intact', () => {
  assert.equal(typographie("<p title=\"l'a : b\">l'IA : « oui » ?</p><pre>l'a : b</pre>"), "<p title=\"l'a : b\">l’IA\u00a0: «\u00a0oui\u00a0»\u00a0?</p><pre>l'a : b</pre>");
});

test('chaque page propose la suite, et la musique reste coupée au départ', () => {
  for (const p of ['projets', 'passions', 'parcours', 'portfolio-apprentissage', 'contact']) assert.match(lire(p), /class="a-suivre"/, p);
  for (const [url, h] of toutes()) { assert.match(h, /<button class="son"[^>]* hidden/, url); assert.doesNotMatch(h, /<audio|\.mp3/, url); }
  assert.equal(fs.readdirSync(path.join(D, '_astro')).filter((f) => f.endsWith('.mp3')).length, 9);
});

test('aucune image inutilisée dans les sources', () => {
  const src = fs.readdirSync('src', { recursive: true }).filter((f) => /\.(astro|mdx|ts)$/.test(f)).map((f) => fs.readFileSync(path.join('src', f), 'utf8')).join();
  for (const f of fs.readdirSync('src/assets')) assert.ok(src.includes(f.replace('.webp', '')), f);
});

test('chaque page a son image de partage, et chaque grand projet a la sienne', () => {
  const vues = new Set();
  for (const [url, h] of toutes()) {
    const image = h.match(/<meta property="og:image" content="([^"]+)"/)?.[1];
    assert.ok(image && fs.existsSync(path.join(D, new URL(image).pathname)), `image de partage de ${url}`);
    if (/^\/projets\/./.test(url)) { assert.ok(!vues.has(image) && !image.endsWith('/partage.jpg'), `image propre à ${url}`); vues.add(image); }
  }
  assert.equal(vues.size, 6);
});
