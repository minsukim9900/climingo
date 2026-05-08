import { defineConfig, globalIgnores } from "eslint/config";
import boundaries from "eslint-plugin-boundaries";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const fsdRestrictedImportPatterns = [
  {
    group: ["@/widgets/*/*", "@/features/*/*", "@/entities/*/*"],
    message: "Import from the slice public API instead, e.g. '@/features/auth'.",
  },
];

const appImportRestriction = {
  group: ["@/app", "@/app/*"],
  message: "Lower FSD layers must not import from app.",
};

const widgetsImportRestriction = {
  group: ["@/widgets", "@/widgets/*"],
  message: "Do not import widgets from this layer.",
};

const featuresImportRestriction = {
  group: ["@/features", "@/features/*"],
  message: "Do not import features from this layer.",
};

const entitiesImportRestriction = {
  group: ["@/entities", "@/entities/*"],
  message: "Do not import entities from this layer.",
};

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  {
    files: ["src/**/*.{ts,tsx}"],
    plugins: {
      boundaries,
    },
    settings: {
      "boundaries/elements": [
        { type: "app", pattern: "src/app/**" },
        { type: "widgets", pattern: "src/widgets/*/**" },
        { type: "features", pattern: "src/features/*/**" },
        { type: "entities", pattern: "src/entities/*/**" },
        { type: "shared", pattern: "src/shared/**" },
      ],
      "import/resolver": {
        typescript: {
          alwaysTryTypes: true,
        },
      },
    },
    rules: {
      "boundaries/dependencies": [
        "error",
        {
          default: "allow",
          rules: [
            {
              from: { type: "widgets" },
              disallow: { to: { type: "app" } },
              message: "widgets must not import from app.",
            },
            {
              from: { type: "features" },
              disallow: { to: { type: ["app", "widgets"] } },
              message: "features can import only entities/shared or local files.",
            },
            {
              from: { type: "entities" },
              disallow: { to: { type: ["app", "widgets", "features"] } },
              message: "entities can import only shared or local files.",
            },
            {
              from: { type: "shared" },
              disallow: { to: { type: ["app", "widgets", "features", "entities"] } },
              message: "shared must not import from upper FSD layers.",
            },
          ],
        },
      ],
      "import/no-internal-modules": [
        "error",
        {
          forbid: ["@/widgets/*/*", "@/features/*/*", "@/entities/*/*"],
        },
      ],
      "no-restricted-imports": [
        "error",
        {
          patterns: fsdRestrictedImportPatterns,
        },
      ],
    },
  },
  {
    files: ["src/{widgets,features,entities}/*/{ui,api,model,lib,config}/index.{ts,tsx}"],
    rules: {
      "no-restricted-syntax": [
        "error",
        {
          selector: "Program",
          message:
            "Segment index files are forbidden. Use <Slice>/index.ts as the only public API.",
        },
      ],
    },
  },
  {
    files: ["src/widgets/**/*.{ts,tsx}"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            ...fsdRestrictedImportPatterns,
            appImportRestriction,
            widgetsImportRestriction,
          ],
        },
      ],
    },
  },
  {
    files: ["src/features/**/*.{ts,tsx}"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            ...fsdRestrictedImportPatterns,
            appImportRestriction,
            widgetsImportRestriction,
            featuresImportRestriction,
          ],
        },
      ],
    },
  },
  {
    files: ["src/entities/**/*.{ts,tsx}"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            ...fsdRestrictedImportPatterns,
            appImportRestriction,
            widgetsImportRestriction,
            featuresImportRestriction,
            entitiesImportRestriction,
          ],
        },
      ],
    },
  },
  {
    files: ["src/shared/**/*.{ts,tsx}"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            appImportRestriction,
            widgetsImportRestriction,
            featuresImportRestriction,
            entitiesImportRestriction,
          ],
        },
      ],
    },
  },
  globalIgnores([
    ".next/**",
    "out/**",
    "build/**",
    "storybook-static/**",
    "next-env.d.ts",
  ]),
]);

export default eslintConfig;
