-- 1. Create Profiles table (links to auth.users)
CREATE TABLE public.profiles (
  id UUID REFERENCES auth.users(id) ON DELETE CASCADE PRIMARY KEY,
  role TEXT NOT NULL CHECK (role IN ('customer', 'business')),
  phone_number TEXT,
  full_name TEXT,
  totp_secret TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

-- Profiles Policies
CREATE POLICY "Users can view their own profile."
ON public.profiles FOR SELECT
USING (auth.uid() = id);

CREATE POLICY "Users can update their own profile."
ON public.profiles FOR UPDATE
USING (auth.uid() = id);

-- 2. Create Businesses table (extends profiles for businesses)
CREATE TABLE public.businesses (
  id UUID REFERENCES public.profiles(id) ON DELETE CASCADE PRIMARY KEY,
  name TEXT NOT NULL,
  logo_url TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.businesses ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can view businesses."
ON public.businesses FOR SELECT
USING (true);

CREATE POLICY "Business owners can update their business."
ON public.businesses FOR UPDATE
USING (auth.uid() = id);

-- 3. Create Loyalty Cards table (stores points per customer per business)
CREATE TABLE public.loyalty_cards (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
  business_id UUID REFERENCES public.businesses(id) ON DELETE CASCADE,
  points INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(customer_id, business_id)
);

ALTER TABLE public.loyalty_cards ENABLE ROW LEVEL SECURITY;

-- Customers can see their own points
CREATE POLICY "Customers can view their own loyalty cards."
ON public.loyalty_cards FOR SELECT
USING (auth.uid() = customer_id);

-- Businesses can see loyalty cards for their business
CREATE POLICY "Businesses can view loyalty cards for their business."
ON public.loyalty_cards FOR SELECT
USING (auth.uid() = business_id);

-- Businesses can update loyalty cards for their business
CREATE POLICY "Businesses can update loyalty cards for their business."
ON public.loyalty_cards FOR UPDATE
USING (auth.uid() = business_id);

-- Businesses can insert new loyalty cards for their business
CREATE POLICY "Businesses can insert loyalty cards for their business."
ON public.loyalty_cards FOR INSERT
WITH CHECK (auth.uid() = business_id);

-- 4. Create Scan History table (ledger)
CREATE TABLE public.scan_history (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
  business_id UUID REFERENCES public.businesses(id) ON DELETE CASCADE,
  points_awarded INTEGER NOT NULL DEFAULT 1,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.scan_history ENABLE ROW LEVEL SECURITY;

-- Businesses can view their scan history
CREATE POLICY "Businesses can view their scan history."
ON public.scan_history FOR SELECT
USING (auth.uid() = business_id);

-- Businesses can insert into their scan history
CREATE POLICY "Businesses can insert into their scan history."
ON public.scan_history FOR INSERT
WITH CHECK (auth.uid() = business_id);

-- Trigger to automatically insert into profiles on signup (Optional, but recommended)
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, role, phone_number, full_name, totp_secret)
  VALUES (
    new.id,
    COALESCE((new.raw_user_meta_data->>'role'), 'customer'),
    new.phone,
    new.raw_user_meta_data->>'full_name',
    encode(gen_random_bytes(10), 'base64') -- Secure random secret for TOTP
  );
  RETURN new;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE PROCEDURE public.handle_new_user();
