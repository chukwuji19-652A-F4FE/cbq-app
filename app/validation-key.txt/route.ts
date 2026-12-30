import { NextResponse } from "next/server";

const VALIDATION_KEY =
  "a5d7ba42ae1b56e8ad6e27fd641c08e2733d80809bbc157b03a71a1d4ff07e92a923fb07ae64cfcee993f3ef8edcffbd1e75904c65813f210fadb8af17d8fb74";

export async function GET() {
  return new NextResponse(VALIDATION_KEY, {
    status: 200,
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "no-store, no-cache, must-revalidate",
    },
  });
}