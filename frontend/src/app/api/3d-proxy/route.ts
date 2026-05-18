import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  const url = request.nextUrl.searchParams.get("url");

  if (!url) {
    return new NextResponse("url 파라미터가 필요합니다.", { status: 400 });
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

  const patched = html.replace(
    "</head>",
    `<style>header { display: none !important; }</style></head>`,
  );

  return new NextResponse(patched, {
    headers: {
      "Content-Type": "text/html; charset=utf-8",
    },
  });
}
