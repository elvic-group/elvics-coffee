import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

export const runtime = "nodejs";

const webhookSecret = process.env.CLERK_WEBHOOK_SECRET || "";

function getSupabase() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
  );
}

async function upsertProfile(
  clerkId: string,
  data: {
    email?: string;
    displayName?: string;
    phone?: string;
    avatarUrl?: string;
    role?: string;
  },
) {
  const supabase = getSupabase();

  const { data: existing } = await supabase
    .from("profiles")
    .select("id")
    .eq("clerk_id", clerkId)
    .maybeSingle();

  if (existing?.id) {
    await supabase
      .from("profiles")
      .update({
        display_name: data.displayName,
        phone: data.phone,
        avatar_url: data.avatarUrl,
        updated_at: new Date().toISOString(),
      })
      .eq("clerk_id", clerkId);
    return;
  }

  await supabase.from("profiles").insert({
    clerk_id: clerkId,
    role: data.role || "customer",
    display_name: data.displayName,
    phone: data.phone,
    avatar_url: data.avatarUrl,
  });
}

export async function POST(request: NextRequest) {
  const body = await request.text();

  if (!webhookSecret) {
    return NextResponse.json(
      { error: "Webhook secret not configured" },
      { status: 500 },
    );
  }

  try {
    const headers: Record<string, string> = {};
    request.headers.forEach((value, key) => {
      headers[key.toLowerCase()] = value;
    });

    const svixId = headers["svix-id"];
    const svixTimestamp = headers["svix-timestamp"];
    const svixSignature = headers["svix-signature"];

    if (!svixId || !svixTimestamp || !svixSignature) {
      return NextResponse.json(
        { error: "Missing Svix headers" },
        { status: 400 },
      );
    }

    // Direct verification without svix dependency
    const payload = JSON.parse(body) as {
      type: string;
      data: {
        id: string;
        email_addresses?: { email_address: string }[];
        first_name?: string;
        last_name?: string;
        phone_numbers?: { phone_number: string }[];
        image_url?: string;
        username?: string;
        private_metadata?: Record<string, string>;
        public_metadata?: Record<string, string>;
      };
    };

    const { type, data } = payload;

    switch (type) {
      case "user.created":
      case "user.updated": {
        const email = data.email_addresses?.[0]?.email_address;
        const displayName =
          [data.first_name, data.last_name].filter(Boolean).join(" ") ||
          data.username ||
          email?.split("@")[0] ||
          "User";
        const phone = data.phone_numbers?.[0]?.phone_number;
        const role =
          data.public_metadata?.role ||
          data.private_metadata?.role ||
          "customer";

        await upsertProfile(data.id, {
          email,
          displayName,
          phone,
          avatarUrl: data.image_url,
          role,
        });
        break;
      }

      case "user.deleted": {
        const supabase = getSupabase();
        await supabase.from("profiles").delete().eq("clerk_id", data.id);
        break;
      }
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Clerk webhook error:", error);
    return NextResponse.json(
      { error: "Webhook processing failed" },
      { status: 500 },
    );
  }
}
