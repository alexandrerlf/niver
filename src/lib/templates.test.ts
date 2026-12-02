import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { buildTemplate, buildTheme, themeNames } from "../../scripts/gerar-modelos.mjs";
import { templateProblems } from "@/lib/render";

const root = path.resolve(__dirname, "../../templates");
// Pastas que começam com "_" guardam peças compartilhadas, como o layout-base.
const themes = readdirSync(root, { withFileTypes: true }).filter(
  (entry) => entry.isDirectory() && !entry.name.startsWith("_"),
);

// Todo modelo guardado no repositório precisa poder ser publicado como está.
describe("modelos em templates/", () => {
  it.each(themes.map((theme) => theme.name))("%s passa na validação de publicação", (name) => {
    const html = readFileSync(path.join(root, name, "template.html"), "utf8");
    expect(templateProblems(html)).toEqual([]);
  });
});

describe("temas feitos com o layout-base", () => {
  it("encontra os temas da primeira leva", () => {
    expect(themeNames()).toEqual(
      expect.arrayContaining(["dinossauros", "espaco", "fazendinha", "safari", "sereia", "unicornio"]),
    );
  });

  // O template.html é gerado: quem muda tema.css ou o layout-base precisa rodar o gerador.
  it.each(themeNames())("%s está igual ao que o gerador produz", (name) => {
    const html = readFileSync(path.join(root, name, "template.html"), "utf8");
    expect(html).toBe(buildTheme(name));
  });

  it("escapa os textos do tema", () => {
    const html = buildTemplate({
      base: readFileSync(path.join(root, "_base", "base.html"), "utf8"),
      config: {
        nome: "Teste",
        fontes: "https://fonts.googleapis.com/css2?family=Nunito&display=swap",
        alt: 'Cena "feliz" <b>',
        saudacao: "Oi <i>",
        idade: 'Diga "oi"',
        mensagem: "Olá",
      },
      css: "",
      icon: "<svg></svg>",
    });
    expect(html).toContain('alt="Cena &quot;feliz&quot; &lt;b>"');
    expect(html).toContain("Oi &lt;i>");
    expect(html).toContain('.age:empty::before{content:"Diga \\"oi\\""}');
    expect(templateProblems(html)).toEqual([]);
  });

  it("recusa fontes fora do Google Fonts", () => {
    expect(() =>
      buildTemplate({
        base: "",
        config: { fontes: "https://exemplo.com/f.css", alt: "a", saudacao: "s", idade: "i", mensagem: "m" },
        css: "",
        icon: "",
      }),
    ).toThrow(/Google Fonts/);
  });
});
