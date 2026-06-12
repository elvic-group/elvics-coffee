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

async function checkAdmin(clerkId: string): Promise<boolean> {
  const supabase = getSupabase();
  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("clerk_id", clerkId)
    .single();
  return profile?.role === "admin" || profile?.role === "barista";
}

function getProfileWithOrders(supabase: ReturnType<typeof getSupabase>) {
  return supabase
    .from("profiles")
    .select(`
      *,
      barista_locations (*),
      orders:orders!barista_id (
        id,
        status,
        total_amount,
        created_at
      )
    `)
    .eq("role", "barista");
}

export async function GET(request: NextRequest) {
  try {
    const { userId } = await auth();
    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const supabase = getSupabase();

    const { searchParams } = new URL(request.url);
    const country = searchParams.get("country");
    const status = searchParams.get("status");

    let query = supabase
      .from("profiles")
      .select(`
        id,
        clerk_id,
        display_name,
        phone,
        country,
        avatar_url,
        created_at,
        barista_locations (lat, lng, is_active, last_updated)
      `)
      .eq("role", "barista");

    if (country) {
      query = query.eq("country", country);
    }

    const { data: baristas, error } = await query;

    if (error) throw error;

    // Enhance with order counts
    const enhanced = await Promise.all(
      (baristas || []).map(async (b) => {
        const { count: totalOrders } = await supabase
          .from("orders")
          .select("*", { count: "exact", head: true })
          .eq("barista_id", b.id);

        const { count: activeOrders } = await supabase
          .from("orders")
          .select("*", { count: "exact", head: true })
          .eq("barista_id", b.id)
          .in("status", ["pending", "confirmed", "preparing", "ready"]);

        return {
          ...b,
          total_orders: totalOrders || 0,
          active_orders: activeOrders || 0,
          is_online: b.barista_locations?.[0]?.is_active || false,
          last_location: b.barista_locations?.[0]
            ? {
                lat: b.barista_locations[0].lat,
                lng: b.barista_locations[0].lng,
                last_updated: b.barista_locations[0].last_updated,
              }
            : null,
        };
      }),
    );

    // Filter by status if needed
    const filtered = status
      ? enhanced.filter((b) =>
          status === "active" ? b.is_online : !b.is_online,
        )
      : enhanced;

    return NextResponse.json({ baristas: filtered });
  } catch (error) {
    console.error("Failed to fetch baristas:", error);
    return NextResponse.json(
      { error: "Failed to fetch baristas" },
      { status: 500 },
    );
  }
}

export async function PUT(request: NextRequest) {
  try {
    const { userId } = await auth();
    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const isAdmin = await checkAdmin(userId);
    if (!isAdmin) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const body = await request.json();
    const { profileId, role, country, display_name } = body;

    if (!profileId) {
      return NextResponse.json({ error: "Profile ID required" }, { status: 400 });
    }

    const supabase = getSupabase();
    const updates: Record<string, unknown> = { updated_at: new Date().toISOString() };
    if (role !== undefined) updates.role = role;
    if (country !== undefined) updates.country = country;
    if (display_name !== undefined) updates.display_name = display_name;

    const { data, error } = await supabase
      .from("profiles")
      .update(updates)
      .eq("id", profileId)
      .select()
      .single();

    if (error) throw error;
    return NextResponse.json({ barista: data });
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to update barista" },
      { status: 500 },
    );
  }
}
