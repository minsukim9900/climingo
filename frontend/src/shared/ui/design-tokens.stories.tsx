import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { useState } from "react";

type Token = {
  name: string;
  value: string;
  resolvedValue: string;
};

type TokenSection = {
  title: string;
  description: string;
  prefixes: string[];
  preview: "color" | "spacing" | "radius" | "typography" | "line" | "shadow";
};

const colorSections: TokenSection[] = [
  {
    title: "Primitive",
    description: "색상 팔레트 원재료입니다. 제품 코드에서는 semantic/component 토큰을 우선 사용합니다.",
    prefixes: ["--color-primitive-"],
    preview: "color",
  },
  {
    title: "Semantic",
    description: "브랜드, 텍스트, 표면, 상태처럼 제품 의미를 담은 색상 토큰입니다.",
    prefixes: ["--color-semantic-", "--color-background", "--color-foreground"],
    preview: "color",
  },
  {
    title: "Component",
    description: "각 공통 UI 컴포넌트가 직접 참조하는 색상 토큰입니다.",
    prefixes: ["--color-component-"],
    preview: "color",
  },
];

const spacingSections: TokenSection[] = [
  {
    title: "Primitive",
    description: "기본 간격 스케일입니다.",
    prefixes: ["--spacing-primitive-"],
    preview: "spacing",
  },
  {
    title: "Semantic",
    description: "공간과 아이콘 크기에 의미를 부여한 간격 토큰입니다.",
    prefixes: ["--spacing-semantic-"],
    preview: "spacing",
  },
  {
    title: "Component",
    description: "컴포넌트별 높이, 패딩, 지름 등 레이아웃 토큰입니다.",
    prefixes: ["--spacing-component-"],
    preview: "spacing",
  },
];

const radiusSections: TokenSection[] = [
  {
    title: "Primitive",
    description: "기본 모서리 반경 스케일입니다.",
    prefixes: ["--radius-primitive-"],
    preview: "radius",
  },
  {
    title: "Semantic",
    description: "표면 형태에 의미를 부여한 반경 토큰입니다.",
    prefixes: ["--radius-semantic-"],
    preview: "radius",
  },
  {
    title: "Component",
    description: "컴포넌트별 모서리 반경 토큰입니다.",
    prefixes: ["--radius-component-"],
    preview: "radius",
  },
];

const typographySections: TokenSection[] = [
  {
    title: "Font Family",
    description: "프로젝트에서 사용하는 글꼴 토큰입니다.",
    prefixes: ["--font-"],
    preview: "typography",
  },
  {
    title: "Font Size",
    description: "텍스트 크기 스케일과 컴포넌트별 텍스트 크기입니다.",
    prefixes: ["--text-"],
    preview: "typography",
  },
  {
    title: "Font Weight",
    description: "글꼴 두께 스케일과 컴포넌트별 두께입니다.",
    prefixes: ["--font-weight-"],
    preview: "typography",
  },
  {
    title: "Line Height",
    description: "줄높이 스케일과 컴포넌트별 줄높이입니다.",
    prefixes: ["--leading-"],
    preview: "typography",
  },
];

const borderSections: TokenSection[] = [
  {
    title: "Border",
    description: "테두리 두께와 스타일 토큰입니다.",
    prefixes: ["--border-"],
    preview: "line",
  },
];

const effectSections: TokenSection[] = [
  {
    title: "Shadow",
    description: "컴포넌트 그림자 토큰입니다.",
    prefixes: ["--shadow-"],
    preview: "shadow",
  },
  {
    title: "Opacity",
    description: "투명도 primitive와 semantic 토큰입니다.",
    prefixes: ["--opacity-"],
    preview: "line",
  },
];

const meta = {
  title: "Design Tokens",
  parameters: {
    layout: "fullscreen",
  },
} satisfies Meta;

export default meta;

type Story = StoryObj<typeof meta>;

export const Colors: Story = {
  render: () => (
    <TokenPage
      description="primitive, semantic, component 색상 토큰을 한 곳에서 확인합니다."
      sections={colorSections}
      title="Colors"
    />
  ),
};

export const Spacing: Story = {
  render: () => (
    <TokenPage
      description="간격, 아이콘 크기, 컴포넌트 레이아웃 토큰을 확인합니다."
      sections={spacingSections}
      title="Spacing"
    />
  ),
};

export const Radius: Story = {
  render: () => (
    <TokenPage
      description="primitive, semantic, component 모서리 반경 토큰을 확인합니다."
      sections={radiusSections}
      title="Radius"
    />
  ),
};

export const Typography: Story = {
  render: () => (
    <TokenPage
      description="글꼴, 크기, 두께, 줄높이 토큰을 확인합니다."
      sections={typographySections}
      title="Typography"
    />
  ),
};

export const Border: Story = {
  render: () => (
    <TokenPage
      description="테두리 두께와 스타일 토큰을 확인합니다."
      sections={borderSections}
      title="Border"
    />
  ),
};

export const Effects: Story = {
  render: () => (
    <TokenPage
      description="그림자와 투명도 토큰을 확인합니다."
      sections={effectSections}
      title="Effects"
    />
  ),
};

function TokenPage({
  description,
  sections,
  title,
}: {
  description: string;
  sections: TokenSection[];
  title: string;
}) {
  const tokens = useDesignTokens();

  return (
    <main className="min-h-screen bg-(--color-background) px-8 py-10 text-(--color-foreground)">
      <div className="mx-auto flex max-w-7xl flex-col gap-10">
        <header className="flex flex-col gap-3">
          <p className="text-sm font-medium text-(--color-semantic-brand-primary)">
            Design Tokens
          </p>
          <h1 className="text-3xl font-bold">{title}</h1>
          <p className="max-w-3xl text-base leading-7 text-(--color-semantic-text-neutral-secondary)">
            {description}
          </p>
        </header>

        {sections.map((section) => (
          <TokenSectionView
            key={section.title}
            section={section}
            tokens={filterTokens(tokens, section.prefixes)}
          />
        ))}
      </div>
    </main>
  );
}

function TokenSectionView({
  section,
  tokens,
}: {
  section: TokenSection;
  tokens: Token[];
}) {
  return (
    <section className="flex flex-col gap-4">
      <div className="flex flex-col gap-1">
        <h2 className="text-xl font-semibold">{section.title}</h2>
        <p className="text-sm leading-6 text-(--color-semantic-text-neutral-secondary)">
          {section.description}
        </p>
      </div>

      {tokens.length > 0 ? (
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
          {tokens.map((token) => (
            <TokenCard key={token.name} preview={section.preview} token={token} />
          ))}
        </div>
      ) : (
        <p className="rounded-lg border border-(--color-semantic-border-neutral-default) bg-(--color-semantic-surface-container-subtle) p-4 text-sm text-(--color-semantic-text-neutral-secondary)">
          이 prefix에 해당하는 토큰을 찾지 못했습니다.
        </p>
      )}
    </section>
  );
}

function TokenCard({
  preview,
  token,
}: {
  preview: TokenSection["preview"];
  token: Token;
}) {
  return (
    <article className="flex min-h-24 items-center gap-4 rounded-xl border border-(--color-semantic-border-neutral-default) bg-(--color-semantic-surface-container-default) p-4">
      <TokenPreview preview={preview} token={token} />
      <div className="min-w-0 flex-1">
        <code className="block truncate text-sm font-semibold text-(--color-semantic-text-neutral-primary)">
          {token.name}
        </code>
        <p className="mt-1 truncate text-xs text-(--color-semantic-text-neutral-secondary)">
          {token.value}
        </p>
        {token.resolvedValue && token.resolvedValue !== token.value ? (
          <p className="mt-1 truncate text-xs text-(--color-semantic-text-neutral-tertiary)">
            resolved: {token.resolvedValue}
          </p>
        ) : null}
      </div>
    </article>
  );
}

function TokenPreview({
  preview,
  token,
}: {
  preview: TokenSection["preview"];
  token: Token;
}) {
  if (preview === "color") {
    return (
      <div
        className="size-12 shrink-0 rounded-lg border border-(--color-semantic-border-neutral-default)"
        style={{ background: `var(${token.name})` }}
      />
    );
  }

  if (preview === "spacing") {
    return (
      <div className="flex h-12 w-20 shrink-0 items-center">
        <div
          className="h-4 max-w-20 rounded-full bg-(--color-semantic-brand-primary)"
          style={{ width: `min(var(${token.name}), 80px)` }}
        />
      </div>
    );
  }

  if (preview === "radius") {
    return (
      <div
        className="size-12 shrink-0 border-2 border-(--color-semantic-brand-primary) bg-(--color-semantic-surface-container-subtle)"
        style={{ borderRadius: `var(${token.name})` }}
      />
    );
  }

  if (preview === "typography") {
    return (
      <div className="flex size-12 shrink-0 items-center justify-center rounded-lg bg-(--color-semantic-surface-container-subtle) text-(--color-semantic-brand-primary)">
        Aa
      </div>
    );
  }

  if (preview === "shadow") {
    return (
      <div className="flex size-12 shrink-0 items-center justify-center rounded-lg bg-(--color-semantic-surface-container-default) shadow-[0_2px_8px_rgba(0,0,0,0.1)]">
        <div className="size-5 rounded-full bg-(--color-semantic-brand-primary)" />
      </div>
    );
  }

  return (
    <div className="flex size-12 shrink-0 items-center justify-center rounded-lg bg-(--color-semantic-surface-container-subtle)">
      <div className="h-1 w-8 rounded-full bg-(--color-semantic-brand-primary)" />
    </div>
  );
}

function useDesignTokens() {
  const [tokens] = useState<Token[]>(() => {
    if (typeof document === "undefined") {
      return [];
    }

    const rootStyle = getComputedStyle(document.documentElement);
    const tokenMap = collectTokenMap();

    return [...tokenMap.entries()]
      .map(([name, value]) => ({
        name,
        value,
        resolvedValue: resolveTokenValue(value, tokenMap, rootStyle),
      }))
      .sort((a, b) => a.name.localeCompare(b.name));
  });

  return tokens;
}

function collectTokenMap() {
  const tokenMap = new Map<string, string>();

  for (const styleSheet of Array.from(document.styleSheets)) {
    collectTokensFromRules(getCssRules(styleSheet), tokenMap);
  }

  return tokenMap;
}

function collectTokensFromRules(
  rules: CSSRuleList | null,
  tokenMap: Map<string, string>,
) {
  if (!rules) {
    return;
  }

  for (const rule of Array.from(rules)) {
    if (rule instanceof CSSStyleRule) {
      for (const property of Array.from(rule.style)) {
        if (isDesignToken(property)) {
          tokenMap.set(property, rule.style.getPropertyValue(property).trim());
        }
      }
    }

    if ("cssRules" in rule) {
      collectTokensFromRules((rule as CSSGroupingRule).cssRules, tokenMap);
    }
  }
}

function getCssRules(styleSheet: CSSStyleSheet) {
  try {
    return styleSheet.cssRules;
  } catch {
    return null;
  }
}

function isDesignToken(property: string) {
  return (
    property.startsWith("--color-") ||
    property.startsWith("--spacing-") ||
    property.startsWith("--radius-") ||
    property.startsWith("--font-") ||
    property.startsWith("--text-") ||
    property.startsWith("--leading-") ||
    property.startsWith("--border-") ||
    property.startsWith("--shadow-") ||
    property.startsWith("--opacity-")
  );
}

function filterTokens(tokens: Token[], prefixes: string[]) {
  return tokens.filter((token) =>
    prefixes.some((prefix) => token.name.startsWith(prefix) || token.name === prefix),
  );
}

function resolveTokenValue(
  value: string,
  tokenMap: Map<string, string>,
  rootStyle: CSSStyleDeclaration,
  depth = 0,
): string {
  if (depth > 8 || !value.includes("var(")) {
    return value;
  }

  const resolved = value.replace(/var\((--[\w-]+)(?:,[^)]+)?\)/g, (_, tokenName) => {
    const nestedValue = tokenMap.get(tokenName) ?? rootStyle.getPropertyValue(tokenName).trim();

    return nestedValue || tokenName;
  });

  return resolveTokenValue(resolved, tokenMap, rootStyle, depth + 1);
}
