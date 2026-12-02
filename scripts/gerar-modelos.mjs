// Monta o template.html de cada tema a partir do layout-base (templates/_base/base.html).
// Uso: node scripts/gerar-modelos.mjs
// Cada tema em templates/<tema>/ tem:
//   tema.json    nome, fontes (link do Google Fonts), alt da arte, saudação e textos padrão
//   tema.css     variáveis de cor e o CSS próprio do tema
//   icone.svg    ícone do botão de confirmar presença
//   efeitos.html (opcional) elementos animados por cima da arte, só com CSS
// O template.html gerado é o que se cola em /admin/modelos. Não edite ele à mão.
import { existsSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../templates");

const cssString = (text) => `"${String(text).replace(/\\/g, "\\\\").replace(/"/g, '\\"')}"`;
const attr = (text) => String(text).replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
const html = (text) => String(text).replace(/&/g, "&amp;").replace(/</g, "&lt;");

export function themeNames(root = ROOT) {
  return readdirSync(root, { withFileTypes: true })
    .filter((entry) => entry.isDirectory() && existsSync(path.join(root, entry.name, "tema.json")))
    .map((entry) => entry.name)
    .sort();
}

export function buildTemplate({ base, config, css, icon, effects = "" }) {
  for (const key of ["fontes", "alt", "saudacao", "mensagem", "idade"]) {
    if (!config[key]) throw new Error(`tema.json sem "${key}"`);
  }
  if (!config.fontes.startsWith("https://fonts.googleapis.com/")) {
    throw new Error("As fontes precisam vir do Google Fonts, que é o que o convite libera.");
  }
  const defaults = `.age:empty::before{content:${cssString(config.idade)}}
.message:empty::before{content:${cssString(config.mensagem)}}`;
  const parts = {
    "<!-- tema:fontes -->": `<link href="${attr(config.fontes)}" rel="stylesheet">`,
    "/* tema:css */": `/* Tema: ${config.nome} */\n${defaults}\n${css.trim()}`,
    "<!-- tema:alt -->": attr(config.alt),
    "<!-- tema:efeitos -->": effects.trim() ? `\n${effects.trim()}\n  ` : "",
    "<!-- tema:saudacao -->": html(config.saudacao),
    "<!-- tema:icone -->": icon.trim(),
  };
  let out = base;
  for (const [marker, value] of Object.entries(parts)) {
    if (!out.includes(marker)) throw new Error(`O layout-base perdeu o marcador ${marker}`);
    out = out.replace(marker, () => value);
  }
  return out;
}

export function buildTheme(name, root = ROOT) {
  const dir = path.join(root, name);
  const read = (file) => readFileSync(path.join(dir, file), "utf8");
  return buildTemplate({
    base: readFileSync(path.join(root, "_base", "base.html"), "utf8"),
    config: JSON.parse(read("tema.json")),
    css: read("tema.css"),
    icon: read("icone.svg"),
    effects: existsSync(path.join(dir, "efeitos.html")) ? read("efeitos.html") : "",
  });
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  for (const name of themeNames()) {
    writeFileSync(path.join(ROOT, name, "template.html"), buildTheme(name));
    console.log(`templates/${name}/template.html`);
  }
}
