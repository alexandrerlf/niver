export function themeNames(root?: string): string[];
export function buildTemplate(input: {
  base: string;
  config: Record<string, string>;
  css: string;
  icon: string;
  effects?: string;
}): string;
export function buildTheme(name: string, root?: string): string;
