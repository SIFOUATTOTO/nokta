import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function POST(req: Request) {
  try {
    const supabase = await createClient();

    // 1. Verify caller is a business
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { data: businessProfile } = await supabase.from('profiles').select('role').eq('id', user.id).single();
    if (businessProfile?.role !== 'business') {
      return NextResponse.json({ error: "Forbidden: Not a business account" }, { status: 403 });
    }

    const body = await req.json();
    const { token } = body;

    if (!token) {
      return NextResponse.json({ error: "Missing token" }, { status: 400 });
    }

    const parts = token.split("|");
    if (parts.length !== 3 || parts[0] !== "NOKTA") {
      return NextResponse.json({ error: "Invalid token format" }, { status: 400 });
    }

    const customerId = parts[1];
    const totp = parts[2];

    // 2. Fetch customer totp_secret
    const { data: customerData, error: customerError } = await supabase
      .from('profiles')
      .select('totp_secret')
      .eq('id', customerId)
      .eq('role', 'customer')
      .single();

    if (customerError || !customerData) {
      return NextResponse.json({ error: "Customer not found" }, { status: 404 });
    }

    // 3. Verify TOTP (Using base64 mock hash for demo, matching frontend)
    const step = Math.floor(Date.now() / 60000);
    const expectedTotp = btoa(`${customerData.totp_secret}-${step}`);
    const expectedTotpPrev = btoa(`${customerData.totp_secret}-${step - 1}`);
    const isValid = totp === expectedTotp || totp === expectedTotpPrev;
    
    if (!isValid) {
      return NextResponse.json({ error: "Token expired or invalid" }, { status: 401 });
    }

    // 4. Rate Limiting via DB scan_history
    const fiveMinutesAgo = new Date(Date.now() - 5 * 60 * 1000).toISOString();
    const { count, error: countError } = await supabase
      .from('scan_history')
      .select('*', { count: 'exact', head: true })
      .eq('customer_id', customerId)
      .eq('business_id', user.id)
      .gte('created_at', fiveMinutesAgo);

    if (countError) {
      return NextResponse.json({ error: "Database error" }, { status: 500 });
    }

    if (count && count >= 2) {
      return NextResponse.json({ error: "Rate limit exceeded (Max 2 scans per 5 mins)" }, { status: 429 });
    }

    // 5. Transaction: Insert Scan & Update Loyalty Card
    // First insert into scan_history
    const { error: insertError } = await supabase
      .from('scan_history')
      .insert({ customer_id: customerId, business_id: user.id, points_awarded: 1 });

    if (insertError) {
       return NextResponse.json({ error: "Failed to record scan" }, { status: 500 });
    }

    // Upsert logic for loyalty card via a DB function would be best, 
    // but here is a simple fetch-then-update logic for the demo.
    const { data: loyaltyCard } = await supabase
      .from('loyalty_cards')
      .select('points')
      .eq('customer_id', customerId)
      .eq('business_id', user.id)
      .single();

    if (loyaltyCard) {
      await supabase
        .from('loyalty_cards')
        .update({ points: loyaltyCard.points + 1 })
        .eq('customer_id', customerId)
        .eq('business_id', user.id);
    } else {
      await supabase
        .from('loyalty_cards')
        .insert({ customer_id: customerId, business_id: user.id, points: 1 });
    }

    return NextResponse.json({ success: true, message: "Point awarded!" });

  } catch (err) {
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
