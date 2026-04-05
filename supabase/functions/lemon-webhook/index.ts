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
    const body = await req.json();
    const eventName = body.meta?.event_name;
    const customData = body.meta?.custom_data || {};
    const userId = customData.user_id;
    const paymentType = customData.payment_type;

    console.log(`Webhook received: ${eventName}, user: ${userId}, type: ${paymentType}`);

    if (!userId) {
      console.error("No user_id in webhook custom data");
      return new Response(JSON.stringify({ received: true }), {
        status: 200,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
    );

    if (eventName === "order_created" && paymentType === "donation") {
      // One-time donation
      await supabase
        .from("profiles")
        .update({ is_supporter: true })
        .eq("user_id", userId);
      console.log(`User ${userId} marked as supporter`);
    }

    if (eventName === "subscription_created" && paymentType === "pro") {
      // Pro subscription
      const subscriptionId = body.data?.id;
      const customerId = body.data?.attributes?.customer_id;
      await supabase
        .from("profiles")
        .update({
          is_premium: true,
          lemon_subscription_id: String(subscriptionId || ""),
          lemon_customer_id: String(customerId || ""),
        })
        .eq("user_id", userId);
      console.log(`User ${userId} upgraded to premium`);
    }

    if (eventName === "subscription_cancelled" || eventName === "subscription_expired") {
      await supabase
        .from("profiles")
        .update({ is_premium: false, lemon_subscription_id: null })
        .eq("user_id", userId);
      console.log(`User ${userId} premium cancelled`);
    }

    return new Response(JSON.stringify({ received: true }), {
      status: 200,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error) {
    console.error("Webhook error:", error);
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
