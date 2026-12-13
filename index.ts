// Spider Market: secure order endpoint (Supabase Edge Function)
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

const reply = (status: number, body: unknown) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return reply(405, { error: "METHOD_NOT_ALLOWED" });

  try {
    const url = Deno.env.get("SUPABASE_URL");
    const anonKey = Deno.env.get("SUPABASE_ANON_KEY");
    const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
    if (!url || !anonKey || !serviceKey) {
      return reply(500, { error: "SERVER_NOT_CONFIGURED" });
    }

    const authHeader = req.headers.get("Authorization") ?? "";
    if (!authHeader.startsWith("Bearer ")) return reply(401, { error: "UNAUTHORIZED" });
    const token = authHeader.slice("Bearer ".length);

    const authClient = createClient(url, anonKey, {
      global: { headers: { Authorization: `Bearer ${token}` } },
      auth: { persistSession: false, autoRefreshToken: false },
    });
    const { data: authData, error: authError } = await authClient.auth.getUser(token);
    if (authError || !authData.user) return reply(401, { error: "INVALID_SESSION" });

    const body = await req.json();
    if (!Array.isArray(body.items) || body.items.length < 1 || body.items.length > 50) {
      return reply(400, { error: "INVALID_ITEMS" });
    }
    const items = body.items.map((item: any) => ({
      product_id: String(item.product_id ?? ""),
      quantity: Number(item.quantity),
    }));
    if (items.some((x: any) =>
      !/^[0-9a-f-]{36}$/i.test(x.product_id) ||
      !Number.isInteger(x.quantity) || x.quantity < 1 || x.quantity > 1000
    )) return reply(400, { error: "INVALID_ITEM_FORMAT" });

    const address = body.delivery_address;
    if (!address || typeof address !== "object" || Array.isArray(address)) {
      return reply(400, { error: "DELIVERY_ADDRESS_REQUIRED" });
    }

    // Service role is used only on the server after verifying the user's JWT.
    const adminClient = createClient(url, serviceKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
    const { data: orderId, error } = await adminClient.rpc("create_order_secure", {
      p_customer_id: authData.user.id,
      p_items: items,
      p_delivery_address: address,
    });
    if (error) {
      const known = ["PRODUCT_UNAVAILABLE", "INSUFFICIENT_STOCK", "INVALID_QUANTITY",
        "MIXED_CURRENCIES_NOT_SUPPORTED", "INVALID_ITEMS"];
      const message = known.find((code) => error.message.includes(code));
      return reply(message ? 409 : 400, { error: message ?? "ORDER_CREATION_FAILED" });
    }
    return reply(201, { order_id: orderId, status: "pending" });
  } catch (_error) {
    return reply(400, { error: "INVALID_REQUEST" });
  }
});
