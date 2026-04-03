
-- Drop the existing ALL policy that only checks admin (it allows INSERT for admins but doesn't block non-admins explicitly)
DROP POLICY IF EXISTS "Admins can manage roles" ON public.user_roles;

-- Explicit INSERT policy: only admins
CREATE POLICY "Only admins can insert roles"
ON public.user_roles
FOR INSERT
TO authenticated
WITH CHECK (public.has_role(auth.uid(), 'admin'));

-- Explicit UPDATE policy: only admins
CREATE POLICY "Only admins can update roles"
ON public.user_roles
FOR UPDATE
TO authenticated
USING (public.has_role(auth.uid(), 'admin'));

-- Explicit DELETE policy: only admins
CREATE POLICY "Only admins can delete roles"
ON public.user_roles
FOR DELETE
TO authenticated
USING (public.has_role(auth.uid(), 'admin'));
