import { type NextRequest, NextResponse } from "next/server";

const BACKEND = process.env.NEXT_PUBLIC_GARDEN_API_URL ?? "https://web-database-six.vercel.app/api";

async function handler(req: NextRequest, { params }: { params: Promise<{ path: string[] }> }) {
  const targetPath = req.nextUrl.pathname.replace(/^\/api\/proxy/, "");
  const search = req.nextUrl.search;
  const url = `${BACKEND}${targetPath}${search}`;

  const headers = new Headers();
  req.headers.forEach((v, k) => {
    if (k !== "host") headers.set(k, v);
  });

  const body = req.method !== "GET" && req.method !== "HEAD" ? req.body : undefined;

  const res = await fetch(url, {
    method: req.method,
    headers,
    body,
    // @ts-expect-error — Node fetch requires duplex when body is a stream
    duplex: "half",
  });

  const resHeaders = new Headers();
  res.headers.forEach((v, k) => {
    if (k.toLowerCase() !== "content-encoding" && k.toLowerCase() !== "content-length") {
      resHeaders.set(k, v);
    }
  });

  return new NextResponse(res.body, {
    status: res.status,
    headers: resHeaders,
  });
}

export const GET = handler;
export const POST = handler;
export const PUT = handler;
export const DELETE = handler;
export const PATCH = handler;
