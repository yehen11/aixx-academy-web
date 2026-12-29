import { dirname } from "path";
import { fileURLToPath } from "url";
import { FlatCompat } from "@eslint/eslintrc";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const compat = new FlatCompat({
  baseDirectory: __dirname,
});

const eslintConfig = [
  ...compat.extends("next/core-web-vitals", "next/typescript"),
  {
    ignores: [
      "node_modules/**",
      ".next/**",
      "out/**",
      "build/**",
      "next-env.d.ts",
      ".github/**",
    ],
  },

  {
    files: ["src/**/*.{ts,tsx}"],
    ignores: ["src/shared/api/**", "src/features/auth/context.tsx"],
    rules: {
      "no-restricted-imports": ["error", {
        paths: [{ name: "@/shared/api/storage", message: "Use useLearnerAuth() or learnerApi instead of the token." }],
      }],
    },
  },
];

export default eslintConfig;
