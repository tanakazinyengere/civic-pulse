import { supabase } from '@/integrations/supabase/client';

export const LEMON_VARIANT_IDS = {
  donation: '1487206',
  pro: '947094',
} as const;

export async function createCheckout(type: 'donation' | 'pro') {
  const variantId = LEMON_VARIANT_IDS[type];

  const { data, error } = await supabase.functions.invoke('lemon-checkout', {
    body: { variant_id: variantId, type },
  });

  if (error) throw new Error(error.message || 'Failed to create checkout');
  if (!data?.url) throw new Error('No checkout URL returned');

  return data.url as string;
}
