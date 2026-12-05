import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { isServerDemoMode } from "@/lib/demo";

export async function POST() {
  if (!isServerDemoMode()) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const email = process.env.DEMO_ACCOUNT_EMAIL || "editorial@blog-app.dev";
  const password = process.env.DEMO_ACCOUNT_PASSWORD;

  if (!password) {
    return NextResponse.json(
      { error: "Demo login is not configured." },
      { status: 503 }
    );
  }

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (error || !data.session) {
    return NextResponse.json(
      { error: error?.message || "Demo sign-in failed." },
      { status: 401 }
    );
  }

  return NextResponse.json({
    ok: true,
    user: {
      id: data.user.id,
      email: data.user.email,
    },
  });
}
