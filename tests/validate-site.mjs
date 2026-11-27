import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import { join } from "node:path";

const root = process.cwd();
const load = (path) => readFileSync(join(root, path), "utf8");

const html = load("index.html");
const css = load("assets/css/styles.css");
const js = load("assets/js/main.js");

for (const path of ["index.html", "assets/css/styles.css", "assets/js/main.js", "assets/favicon.svg", "README.md"]) {
  assert.ok(existsSync(join(root, path)), "Fichier manquant : " + path);
}

assert.match(html, /<html lang="fr">/, "Langue de la page manquante");
assert.match(html, /<main id="contenu">/, "Zone principale manquante");
assert.match(html, /<meta name="description"/, "Meta description manquante");
assert.match(html, /aria-label="Navigation principale"/, "Navigation accessible manquante");
assert.match(html, /assets\/css\/styles\.css/, "Stylesheet absente");
assert.match(html, /assets\/js\/main\.js/, "JavaScript absent");

const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map((match) => match[1]);
assert.equal(ids.length, new Set(ids).size, "IDs HTML dupliqués");
for (const [, anchor] of html.matchAll(/href="#([^"]+)"/g)) {
  assert.ok(ids.includes(anchor), "Ancre interne cassée : #" + anchor);
}

for (const tag of ["main", "header", "nav", "footer", "section", "article", "details"]) {
  const opening = (html.match(new RegExp("<" + tag + "(?:\\s|>)", "g")) || []).length;
  const closing = (html.match(new RegExp("</" + tag + ">", "g")) || []).length;
  assert.equal(opening, closing, "Balises non équilibrées : " + tag);
}

assert.equal(
  (css.match(/{/g) || []).length,
  (css.match(/}/g) || []).length,
  "Accolades CSS non équilibrées"
);
assert.match(css, /@media \(max-width: 690px\)/, "Responsive mobile absent");
assert.match(css, /prefers-reduced-motion/, "Gestion des animations accessibles absente");
assert.match(js, /aria-expanded/, "Gestion du menu accessible absente");
assert.match(js, /filter-button/, "Filtre de médiathèque absent");

const cards = [...html.matchAll(/class="resource-card reveal"/g)];
assert.equal(cards.length, 6, "Six pistes éditoriales attendues");

console.log("Validation statique CRP : OK");
