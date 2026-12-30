import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";

export async function POST(req: NextRequest) {
  try {
    const { accessToken } = await req.json();
    if (!accessToken || typeof accessToken !== "string") {
      return NextResponse.json({ error: "Missing accessToken" }, { status: 400 });
    }

    const apiKey = process.env.PI_API_KEY;
    if (!apiKey) {
      return NextResponse.json({ error: "Server PI_API_KEY not configured" }, { status: 500 });
    }

    // Verify token with Pi Platform API (confirm exact endpoint path in your Pi SDK docs)
    const verifyRes = await fetch("https://api.minepi.com/v2/me", {
      headers: { Authorization: `Bearer ${accessToken}` },
      cache: "no-store",
    });

    if (!verifyRes.ok) {
      return NextResponse.json({ error: "Invalid Pi access token" }, { status: 401 });
    }

    const piUser = await verifyRes.json();
    const secret = process.env.PI_SESSION_SECRET;
    if (!secret) {
      return NextResponse.json({ error: "Server PI_SESSION_SECRET not configured" }, { status: 500 });
    }

    const payload = Buffer.from(
      JSON.stringify({ uid: piUser.uid, username: piUser.username, exp: Date.now() + 86400_000 })
    ).toString("base64url");
    const sig = crypto.createHmac("sha256", secret).update(payload).digest("base64url");

    return NextResponse.json({
      sessionToken: `${payload}.${sig}`,
      user: {
        uid: piUser.uid,
        username: piUser.username,
      },
    });
  } catch {
    return NextResponse.json({ error: "Auth verification failed" }, { status: 500 });
  }
}
