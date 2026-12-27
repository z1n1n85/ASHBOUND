import js from "@eslint/js";
import globals from "globals";
export default [
  { ignores: ["dist/**", "artwork/**", "references/**", "assets/**"] },
  js.configs.recommended,
  {
    files: ["**/*.{js,mjs}"],
    rules: {
      "no-empty": ["error", { allowEmptyCatch: true }],
      "no-unused-vars": ["error", { args: "none" }],
    },
  },
  {
    files: ["tools/**/*.mjs", "tests/**/*.js", "eslint.config.js"],
    languageOptions: { globals: globals.node },
  },
  { files: ["src/**/*.js", "tools/smoke.mjs"], languageOptions: { globals: globals.browser } },
];
