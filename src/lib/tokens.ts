/**
 * Transforme design-system/tokens.json en variables CSS (:root { --ink: … }).
 * Le design system reste la seule source des valeurs.
 */
import tokens from '../../design-system/tokens.json';

type Tok = { name: string; value: string };

function resolve(value: string) {
  // alias du type « {accent} »
  return value.replace(/\{([\w-]+)\}/g, (_, n) => `var(--${n})`);
}

export function tokensCss() {
  const lines: string[] = [];
  const groups: Tok[][] = [
    tokens.color.tokens, tokens.spacing.tokens, tokens.radius.tokens,
    tokens.shadow.tokens, tokens.blur.tokens, tokens.border.tokens,
  ];
  for (const g of groups) for (const t of g) lines.push(`--${t.name}:${resolve(t.value)}`);
  for (const [k, v] of Object.entries(tokens.type.families)) lines.push(`--font-${k}:${v}`);
  return `:root{${lines.join(';')}}`;
}
