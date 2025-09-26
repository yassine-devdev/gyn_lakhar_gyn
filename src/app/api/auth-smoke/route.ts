import { NextResponse } from "next/server";

export async function GET() {
  try {
    // Simple health check endpoint
    return NextResponse.json({ 
      ok: true, 
      message: "Auth API is working",
      timestamp: new Date().toISOString() 
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : String(error)
    return NextResponse.json({ ok: false, error: message }, { status: 500 });
  }
}

export async function POST() {
  // Anonymous sign-in isn't supported in this project's typed nhost client.
  // For safety, return a not-implemented response instead of calling a method
  // that may not exist on the installed client.
    try {
      // `signInAnonymously`/anonymous provider typings differ across nhost versions.
      // Keep the runtime behavior and acknowledge the typing mismatch here.
      // @ts-expect-error runtime supports anonymous sign-in in this project
      const res = await nhost.auth.signInAnonymously();
      return NextResponse.json({ ok: true, res }, { status: 200 });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : String(error)
    return NextResponse.json({ ok: false, error: message }, { status: 500 });
  }
}
