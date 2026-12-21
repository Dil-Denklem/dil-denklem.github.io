#!/usr/bin/env node
/* Builds offline.html in each folder: the whole game in ONE file that opens by double-click,
   with no internet and no server (browsers refuse to load modules from file://, so the modules
   are bundled with esbuild and every local stylesheet, ../core/css included, is inlined).
   Progress saved in an offline file stays in that browser's storage for file:// pages, separate from the website.
   Run: npm run build */
import { build } from 'esbuild';
import { readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

const FOLDERS = ['animal-safari-quiz', 'animal-safari-quiz-v2', 'clothes', 'body', 'grammar', 'teacher'];

for (const folder of FOLDERS) {
  const dir = fileURLToPath(new URL(`../${folder}/`, import.meta.url));
  const js = await build({
    entryPoints: [dir + 'js/main.js'], bundle: true, write: false,
    format: 'iife', target: ['es2020'], minify: false, legalComments: 'none'
  });
  const code = js.outputFiles[0].text.replace(/<\/script/gi, '<\\/script');

  let html = await readFile(dir + 'index.html', 'utf8');
  for (const [tag, href] of [...html.matchAll(/<link rel="stylesheet" href="((?!https?:)[^"]+\.css)">/g)]) {
    const css = await readFile(new URL(href, 'file://' + dir), 'utf8');
    html = html.replace(tag, () => `<style>\n${css}</style>`);
  }
  html = html.replace('<script type="module" src="js/main.js"></script>', () => `<script>\n${code}</script>`);
  html = html.replace(/<title>(.*?)<\/title>/, '<title>$1 (offline)</title>');
  if (/<link rel="stylesheet" href="(?!https?:)/.test(html) || html.includes('src="js/')) throw new Error(`${folder}: a file was not inlined`);

  await writeFile(dir + 'offline.html', html);
  console.log(`${folder}/offline.html written (${Math.round(html.length / 1024)} KB)`);
}
