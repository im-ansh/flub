import { createClient } from "@supabase/supabase-js";
import { NextResponse } from "next/server";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "https://flub-api.anshbhardwaj-student.workers.dev";

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  const next = searchParams.get("next") ?? "/";

  if (code) {
    const supabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
    );

    const { error, data } = await supabase.auth.exchangeCodeForSession(code);

    if (!error && data?.session) {
      // If the user signed in with Google and we have a provider_token,
      // store it for Google Calendar access
      if (data.session.provider_token) {
        try {
          await fetch(`${API_URL}/api/users/${data.session.user.id}/calendar/connect`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              access_token: data.session.provider_token,
              refresh_token: data.session.provider_refresh_token || null,
            }),
          });
        } catch (e) {
          // Non-critical: calendar connection can fail silently
          console.error("Failed to store calendar token:", e);
        }
      }

      // Check if user needs onboarding (org verification)
      const meta = data.session.user.user_metadata;
      if (!meta?.onboardingComplete) {
        return NextResponse.redirect(`${origin}/onboarding`);
      }

      return NextResponse.redirect(`${origin}${next}`);
    }
  }

  // If there's an error or no code, redirect to login
  return NextResponse.redirect(`${origin}/login`);
}
