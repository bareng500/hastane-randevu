module.exports = {
  root: true,
  env: {
    es6: true,
    node: true,
  },
  extends: [
    'eslint:recommended',
    'plugin:@typescript-eslint/recommended',
  ],
  parser: '@typescript-eslint/parser',
  parserOptions: {
    project: ['tsconfig.json'],
    sourceType: 'module',
  },
  ignorePatterns: ['/lib/**/*', '/node_modules/**/*'],
  plugins: ['@typescript-eslint'],
  rules: {
    quotes: 'off',
    indent: 'off',
    'object-curly-spacing': 'off',
    'max-len': 'off',
    'comma-dangle': 'off',
    '@typescript-eslint/no-explicit-any': 'off',
    'require-jsdoc': 'off',
    'valid-jsdoc': 'off',
  },
};