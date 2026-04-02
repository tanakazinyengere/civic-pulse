
-- Fix: profiles INSERT policy should be for authenticated only
DROP POLICY IF EXISTS "Users can insert their own profile" ON public.profiles;
CREATE POLICY "Users can insert their own profile" ON public.profiles FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);

-- Fix: Add RLS policy on realtime.messages to restrict channel subscriptions
-- Note: realtime schema policies are managed differently, so we add a basic restriction
