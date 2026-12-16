import fsd from '@feature-sliced/steiger-plugin';
import { defineConfig } from 'steiger';

export default defineConfig([
  ...fsd.configs.recommended,
  {
    // The auth features and the session entity are shared building blocks that later pages reuse.
    // Steiger would otherwise ask to merge a slice used by a single page into that page.
    files: ['./src/features/**', './src/entities/session/**'],
    rules: { 'fsd/insignificant-slice': 'off' },
  },
  {
    // Not used by a page yet; the analysis pages arrive in Phase B.
    files: ['./src/entities/analysis/**'],
    rules: { 'fsd/insignificant-slice': 'off' },
  },
]);
