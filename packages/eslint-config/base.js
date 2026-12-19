import js from "@eslint/js"
import stylistic from "@stylistic/eslint-plugin"
import eslintConfigPrettier from "eslint-config-prettier"
import onlyWarn from "eslint-plugin-only-warn"
import turboPlugin from "eslint-plugin-turbo"
import tseslint from "typescript-eslint"

/**
 * A shared ESLint configuration for the repository.
 *
 * @type {import("eslint").Linter.Config[]}
 */
export const config = [
  js.configs.recommended,
  eslintConfigPrettier,
  // Parses TS/TSX and swaps core rules that don't understand types (no-undef, no-unused-vars).
  ...tseslint.configs.recommended,
  {
    plugins: {
      turbo: turboPlugin,
      "@stylistic": stylistic,
    },
    rules: {
      "turbo/no-undeclared-env-vars": "warn",
      // A blank line between sibling JSX elements, so sections read apart. Prettier keeps
      // these lines but never adds them; `eslint --fix` does.
      "@stylistic/jsx-newline": ["warn", { prevent: false }],
    },
  },
  {
    plugins: {
      onlyWarn,
    },
  },
  {
    ignores: ["dist/**"],
  },
]
