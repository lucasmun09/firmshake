import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

const themeDir = resolve(__dirname, '../../src/theme');
const srcDir = resolve(__dirname, '../../src');

function readThemeFile(name: string): string {
  return readFileSync(resolve(themeDir, name), 'utf8');
}

function readSrcFile(relativePath: string): string {
  return readFileSync(resolve(srcDir, relativePath), 'utf8');
}

describe('spacing tokens', () => {
  it('defines core spacing variables in variables.css', () => {
    const css = readThemeFile('variables.css');

    expect(css).toContain('--fs-page-inset-inline');
    expect(css).toContain('--fs-page-inset-block');
    expect(css).toContain('--fs-section-gap');
    expect(css).toContain('--fs-card-gap');
    expect(css).toContain('--fs-form-field-gap');
    expect(css).toContain('--fs-sidebar-inset');
    expect(css).toContain('--fs-toolbar-inset');
  });

  it('defines the full design-token vocabulary used by shared components', () => {
    const css = readThemeFile('variables.css');

    expect(css).toContain('--fs-space-2:');
    expect(css).toContain('--fs-space-3:');
    expect(css).toContain('--fs-gutter:');
    expect(css).toContain('--fs-text-lg:');
    expect(css).toContain('--fs-color-brand:');
    expect(css).toContain('--fs-color-skeleton:');
    expect(css).toContain('--fs-radius-md:');
    expect(css).toContain('--fs-control-radius:');
    expect(css).toContain('--fs-shadow-card:');
    expect(css).toContain('--fs-devo-badge-size:');
  });

  it('defines light-mode Ionic surface colors so drawers are not transparent', () => {
    const css = readThemeFile('variables.css');

    expect(css).toContain('--ion-background-color: #ffffff');
    expect(css).toContain('--ion-text-color: #111111');
    expect(css).toContain('html.ion-palette-dark');
    expect(css).toContain('--ion-background-color: #121212');
  });

  it('applies page inset on AppContentFrame in layout.css', () => {
    const css = readThemeFile('layout.css');

    expect(css).toMatch(/\.app-content-frame[\s\S]*padding-inline:\s*var\(--fs-page-inset-inline\)/);
    expect(css).toContain('.app-content-frame--flush-x');
    expect(css).toContain('.app-tab-content');
    expect(css).toContain('.app-form-stack');
    expect(css).toContain('ion-toolbar.app-toolbar-content');
    expect(css).toContain('--color: var(--ion-text-color)');
    expect(css).toContain('.empty-state');
    expect(css).toContain('.end-of-list');
    expect(css).toContain('ion-action-sheet');
    expect(css).toContain('z-index: 11050');
  });

  it('Browse layout owns horizontal rhythm with flush-x + token insets', () => {
    const home = readSrcFile('features/listings/views/HomePage.vue');

    expect(home).toContain('app-content-frame--flush-x');
    expect(home).toMatch(
      /\.browse-sidebar\s*\{[\s\S]*padding-inline:\s*var\(--fs-page-inset-inline\)\s+var\(--fs-sidebar-inset\)/,
    );
    expect(home).toMatch(/\.browse-main\s*\{[\s\S]*padding-inline:\s*var\(--fs-page-inset-inline\)/);
    expect(home).toMatch(
      /@media\s*\(max-width:\s*767\.98px\)[\s\S]*\.browse-sidebar\s*\{[\s\S]*padding:\s*var\(--fs-sidebar-inset\)/,
    );
    expect(home).toContain('margin-inline: calc(-1 * var(--fs-sidebar-inset))');
  });

  it('MobileFilterPanel does not double sidebar inset', () => {
    const panel = readSrcFile('components/MobileFilterPanel.vue');

    expect(panel).toMatch(
      /\.mobile-filter-panel__body\s*\{[\s\S]*padding-inline:\s*0/,
    );
    expect(panel).toContain('padding-bottom: var(--fs-space-md)');
  });
});
