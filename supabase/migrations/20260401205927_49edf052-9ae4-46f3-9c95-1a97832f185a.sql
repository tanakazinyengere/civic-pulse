
-- Drop the overly permissive SELECT policy
DROP POLICY IF EXISTS "Profiles are viewable by everyone" ON public.profiles;

-- Only authenticated users can read profiles
CREATE POLICY "Authenticated users can view profiles"
ON public.profiles
FOR SELECT
TO authenticated
USING (true);

-- Drop the overly permissive UPDATE policy
DROP POLICY IF EXISTS "Users can update their own profile" ON public.profiles;

-- Users can only update safe fields on their own profile
CREATE POLICY "Users can update own safe profile fields"
ON public.profiles
FOR UPDATE
TO authenticated
USING (auth.uid() = user_id)
WITH CHECK (
  auth.uid() = user_id
  AND is_premium = (SELECT p.is_premium FROM public.profiles p WHERE p.user_id = auth.uid())
  AND municipality_verified = (SELECT p.municipality_verified FROM public.profiles p WHERE p.user_id = auth.uid())
  AND points = (SELECT p.points FROM public.profiles p WHERE p.user_id = auth.uid())
  AND level = (SELECT p.level FROM public.profiles p WHERE p.user_id = auth.uid())
  AND user_type = (SELECT p.user_type FROM public.profiles p WHERE p.user_id = auth.uid())
);
