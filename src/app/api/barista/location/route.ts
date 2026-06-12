import { NextRequest, NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { createClient } from "@supabase/supabase-js";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function getSupabase() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
  );
}

async function getProfileId(clerkId: string): Promise<string | null> {
  const supabase = getSupabase();
  const { data } = await supabase
    .from("profiles")
    .select("id")
    .eq("clerk_id", clerkId)
    .single();
  return data?.id || null;
}

export async function POST(request: NextRequest) {
  try {
    const { userId } = await auth();
    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const profileId = await getProfileId(userId);
    if (!profileId) {
      return NextResponse.json({ error: "Profile not found" }, { status: 404 });
    }

    const body = await request.json();
    const { lat, lng, is_active } = body;

    if (lat === undefined || lng === undefined) {
      return NextResponse.json(
        { error: "Latitude and longitude required" },
        { status: 400 },
      );
    }

    const supabase = getSupabase();

    // Upsert barista location
    const { data: existing } = await supabase
      .from("barista_locations")
      .select("id")
      .eq("barista_id", profileId)
      .maybeSingle();

    const now = new Date().toISOString();

    if (existing?.id) {
      await supabase
        .from("barista_locations")
        .update({
          lat,
          lng,
          is_active: is_active !== undefined ? is_active : true,
          last_updated: now,
        })
        .eq("barista_id", profileId);
    } else {
      await supabase.from("barista_locations").insert({
        barista_id: profileId,
        lat,
        lng,
        is_active: is_active !== undefined ? is_active : true,
        last_updated: now,
      });
    }

    return NextResponse.json({
      success: true,
      location: { lat, lng, updated_at: now },
    });
  } catch (error) {
    console.error("Location update error:", error);
    return NextResponse.json(
      { error: "Failed to update location" },
      { status: 500 },
    );
  }
}

export async function GET(request: NextRequest) {
  try {
    const { userId } = await auth();
    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const supabase = getSupabase();

    const { searchParams } = new URL(request.url);
    const activeOnly = searchParams.get("active") !== "false";
    const country = searchParams.get("country");

    // Get all active barista locations with profile info
    let query = supabase
      .from("barista_locations")
      .select(`
        *,
        profiles:barista_id (
          id,
          display_name,
          country,
          avatar_url
        )
      `);

    if (activeOnly) {
      query = query.eq("is_active", true);
    }

    const { data: locations, error } = await query;

    if (error) throw error;

    // Filter by country if specified
    const filtered = country
      ? (locations || []).filter(
          (loc: Record<string, unknown>) =>
            (loc.profiles as Record<string, unknown>)?.country === country,
        )
      : locations;

    return NextResponse.json({ baristas: filtered });
  } catch (error) {
    console.error("Failed to fetch locations:", error);
    return NextResponse.json(
      { error: "Failed to fetch locations" },
      { status: 500 },
    );
  }
}
