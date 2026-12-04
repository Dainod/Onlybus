import { Colors } from '@shared/colors';
import { Theme } from '@shared/theme';

// camelCase → kebab-case: "textSecondary" → "text-secondary"
const toKebab = (key: string) => key.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`);

/**
 * Expone las constantes de diseño compartidas con la app móvil como variables CSS
 * (--color-primary, --radius-md, --spacing-lg, --font-size-sm...).
 * Así los estilos usan var(--color-*) y nunca colores escritos a mano.
 */
export function applyTheme(root: HTMLElement = document.documentElement) {
  Object.entries(Colors).forEach(([key, value]) => {
    root.style.setProperty(`--color-${toKebab(key)}`, value);
  });

  (Object.keys(Theme) as (keyof typeof Theme)[]).forEach((group) => {
    Object.entries(Theme[group]).forEach(([size, value]) => {
      root.style.setProperty(`--${toKebab(group)}-${size}`, `${value}px`);
    });
  });
}
