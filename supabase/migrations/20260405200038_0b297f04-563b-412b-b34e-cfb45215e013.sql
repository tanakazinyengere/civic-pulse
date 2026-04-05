-- Add payment tracking columns to profiles
ALTER TABLE public.profiles 
ADD COLUMN IF NOT EXISTS is_supporter boolean NOT NULL DEFAULT false,
ADD COLUMN IF NOT EXISTS lemon_customer_id text,
ADD COLUMN IF NOT EXISTS lemon_subscription_id text;

-- Auto-set premium + supporter for the creator
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
BEGIN
  INSERT INTO public.profiles (user_id, display_name, user_type, is_premium, is_supporter)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'display_name', NEW.email),
    COALESCE((NEW.raw_user_meta_data->>'user_type')::user_type, 'general'),
    CASE WHEN NEW.email = 'tanakazinyengere2@gmail.com' THEN true ELSE false END,
    CASE WHEN NEW.email = 'tanakazinyengere2@gmail.com' THEN true ELSE false END
  );
  
  IF NEW.email = 'tanakazinyengere2@gmail.com' THEN
    INSERT INTO public.user_roles (user_id, role) VALUES (NEW.id, 'admin');
  END IF;
  
  INSERT INTO public.user_roles (user_id, role) VALUES (NEW.id, 'general');
  
  IF (NEW.raw_user_meta_data->>'user_type') = 'municipality' THEN
    INSERT INTO public.user_roles (user_id, role) VALUES (NEW.id, 'municipality');
  END IF;
  
  RETURN NEW;
END;
$function$;