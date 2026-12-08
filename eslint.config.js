// eslint.config.js
import js from "@eslint/js";
import globals from "globals";
import prettier from "eslint-config-prettier";

export default [
  { ignores: ["dist/", "serveur/", "donnees/"] },
  js.configs.recommended,
  {
    languageOptions: { globals: globals.browser },
    rules: {
      // à compléter : eqeqeq, no-var, prefer-const
      eqeqeq: "error",
      "no-var": "error",
      "prefer-const": "error",
    },
  },
  prettier, // désactive les règles d'ESLint qui concernent la mise en forme (c'est le rôle de Prettier)
];
