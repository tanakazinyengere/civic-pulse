import { createClient } from "https://esm.sh/@supabase/supabase-js@2.49.1";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    const LEMON_API_KEY = Deno.env.get("LEMON_SQUEEZY_API_KEY");
    if (!LEMON_API_KEY) {
      throw new Error("LEMON_SQUEEZY_API_KEY not configured");
    }

    const authHeader = req.headers.get("Authorization");
    if (!authHeader?.startsWith("Bearer ")) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_ANON_KEY")!,
      { global: { headers: { Authorization: authHeader } } }
    );

    const token = authHeader.replace("Bearer ", "");
    const { data: claimsData, error: claimsError } = await supabase.auth.getClaims(token);
    if (claimsError || !claimsData?.claims) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    const userId = claimsData.claims.sub;

    const { data: userData } = await supabase.auth.getUser(token);
    const userEmail = userData?.user?.email || "";

    const body = await req.json();
    const { variant_id, type } = body;

    if (!variant_id || !type) {
      return new Response(JSON.stringify({ error: "variant_id and type are required" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Build checkout via Lemon Squeezy API
    const checkoutPayload = {
      data: {
        type: "checkouts",
        attributes: {
          checkout_options: {
            embed: true,
            media: false,
          },
          checkout_data: {
            email: userEmail,
            custom: {
              user_id: userId,
              payment_type: type,
            },
          },
          product_options: {
            redirect_url: `${req.headers.get("origin") || "https://tanacivica.lovable.app"}/dashboard?payment=${type}_success`,
          },
        },
        relationships: {
          store: {
            data: {
              type: "stores",
              id: "0", // Will be resolved by variant
            },
          },
          variant: {
            data: {
              type: "variants",
              id: String(variant_id),
            },
          },
        },
      },
    };

    const lemonRes = await fetch("https://api.lemonsqueezy.com/v1/checkouts", {
      method: "POST",
      headers: {
        Accept: "application/vnd.api+json",
        "Content-Type": "application/vnd.api+json",
        Authorization: `Bearer ${LEMON_API_KEY}`,
      },
      body: JSON.stringify(checkoutPayload),
    });

    const lemonData = await lemonRes.json();

    if (!lemonRes.ok) {
      console.error("Lemon Squeezy error:", JSON.stringify(lemonData));
      return new Response(JSON.stringify({ error: "Failed to create checkout", details: lemonData }), {
        status: lemonRes.status,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const checkoutUrl = lemonData.data?.attributes?.url;

    return new Response(JSON.stringify({ url: checkoutUrl }), {
      status: 200,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error) {
    console.error("Checkout error:", error);
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
