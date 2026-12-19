import js from '@eslint/js'
import { defineConfig, globalIgnores } from 'eslint/config'
import prettier from 'eslint-config-prettier/flat'
import globals from 'globals'
import tseslint from 'typescript-eslint'

export default defineConfig([
  globalIgnores(['node_modules/', '.output/', '.nitro/', 'dist/', '.certs/']),
  js.configs.recommended,
  tseslint.configs.recommended,
  {
    files: ['**/*.{js,mjs,cjs,ts,mts,cts}'],
    linterOptions: { reportUnusedDisableDirectives: 'error' },
  },
  {
    files: ['*.{js,ts}', 'server/**/*.ts'],
    languageOptions: { globals: globals.node },
  },
  {
    files: ['cat/vite/**/*.ts'],
    languageOptions: { globals: globals.node },
  },
  {
    files: ['src/client/**/*.ts', 'cat/**/*.ts'],
    languageOptions: { globals: globals.browser },
  },
  prettier,
])
