import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  const url = request.nextUrl.searchParams.get("url");

  if (!url) {
    return new NextResponse("url 파라미터가 필요합니다.", { status: 400 });
  }

  if (!isAllowedProxyUrl(url)) {
    return new NextResponse("허용되지 않은 3D URL입니다.", { status: 403 });
  }

  let html: string;
  try {
    const response = await fetch(url);
    if (!response.ok) {
      return new NextResponse("HTML을 불러오지 못했습니다.", {
        status: response.status,
      });
    }
    html = await response.text();
  } catch {
    return new NextResponse("HTML을 불러오지 못했습니다.", { status: 502 });
  }

  return htmlResponse(patch3dHtml(html));
}

function patch3dHtml(html: string) {
  return html.replace(
    "</head>",
    `<style>header, .controls { display: none !important; }</style></head>`,
  );
}

function isAllowedProxyUrl(rawUrl: string) {
  let parsedUrl: URL;
  try {
    parsedUrl = new URL(rawUrl);
  } catch {
    return false;
  }

  if (parsedUrl.protocol !== "https:" && parsedUrl.protocol !== "http:") {
    return false;
  }

  const allowedOrigins = getAllowedProxyOrigins();

  if (allowedOrigins.size === 0) {
    return process.env.NODE_ENV !== "production";
  }

  return allowedOrigins.has(parsedUrl.origin);
}

function getAllowedProxyOrigins() {
  const origins = new Set<string>();

  for (const origin of parseOriginList(
    process.env.THREE_D_PROXY_ALLOWED_ORIGINS,
  )) {
    origins.add(origin);
  }

  const apiOrigin = getOrigin(process.env.NEXT_PUBLIC_API_BASE_URL);
  if (apiOrigin) {
    origins.add(apiOrigin);
  }

  return origins;
}

function parseOriginList(value?: string) {
  return (value ?? "")
    .split(",")
    .map((item) => getOrigin(item.trim()))
    .filter((origin): origin is string => Boolean(origin));
}

function getOrigin(value?: string) {
  if (!value) {
    return undefined;
  }

  try {
    return new URL(value).origin;
  } catch {
    return undefined;
  }
}

function htmlResponse(html: string) {
  return new NextResponse(html, {
    headers: {
      "Content-Type": "text/html; charset=utf-8",
    },
  });
}
