import globals from 'globals'
export default [{
  files: ['**/*.{js,mjs}'],
  languageOptions: { globals: { ...globals.node, ...globals.browser } },
  rules: { 'no-undef':'error', 'no-unused-vars':'error', 'no-unreachable':'error', 'no-dupe-keys':'error', 'no-constant-condition':'error' }
}]
