import next from 'eslint-config-next'
import tseslint from 'typescript-eslint'
import prettier from 'eslint-config-prettier'

export default [
  ...next,
  ...tseslint.configs.recommendedTypeChecked.map((config) => ({
    ...config,
    files: ['**/*.{ts,tsx}'],
  })),
  {
    files: ['**/*.{ts,tsx}'],
    languageOptions: {
      parserOptions: { projectService: true, tsconfigRootDir: import.meta.dirname },
    },
    rules: {
      '@next/next/no-document-import-in-page': 'off',
      '@typescript-eslint/no-misused-promises': ['error', { checksVoidReturn: { attributes: false } }],
    },
  },
  prettier,
  {
    ignores: ['.next/**', 'next-env.d.ts', 'out/**', 'build/**', 'next.config.js', 'sentry.server.config.js', 'pages/_error.js', 'instrumentation-client.js', 'instrumentation.js', 'eslint.config.mjs'],
  },
]
