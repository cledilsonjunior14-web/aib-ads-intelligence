-- Create clients table
CREATE TABLE clients (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  name text NOT NULL,
  meta_account_id text NOT NULL,
  created_at timestamp with time zone DEFAULT now()
);

-- Profiles table (users)
CREATE TABLE profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email text NOT NULL,
  full_name text,
  role text NOT NULL CHECK (role IN ('admin', 'viewer')),
  client_id uuid REFERENCES clients(id) ON DELETE SET NULL,
  created_at timestamp with time zone DEFAULT now()
);

-- Campaigns table
CREATE TABLE campaigns (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  client_id uuid REFERENCES clients(id) ON DELETE CASCADE,
  meta_campaign_id text NOT NULL,
  name text NOT NULL,
  objective text,
  status text CHECK (status IN ('ACTIVE', 'PAUSED', 'ARCHIVED')),
  created_at timestamp with time zone DEFAULT now(),
  updated_at timestamp with time zone DEFAULT now()
);

-- Adsets table
CREATE TABLE adsets (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  campaign_id uuid REFERENCES campaigns(id) ON DELETE CASCADE,
  client_id uuid REFERENCES clients(id) ON DELETE CASCADE,
  meta_adset_id text NOT NULL,
  name text NOT NULL,
  status text,
  daily_budget numeric,
  lifetime_budget numeric
);

-- Ads table
CREATE TABLE ads (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  adset_id uuid REFERENCES adsets(id) ON DELETE CASCADE,
  client_id uuid REFERENCES clients(id) ON DELETE CASCADE,
  meta_ad_id text NOT NULL,
  name text NOT NULL,
  status text,
  creative_type text CHECK (creative_type IN ('image', 'video', 'carousel')),
  creative_thumbnail_url text
);

-- metrics_daily table
CREATE TABLE metrics_daily (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  entity_type text CHECK (entity_type IN ('account', 'campaign', 'adset', 'ad')),
  entity_id text NOT NULL,
  client_id uuid REFERENCES clients(id) ON DELETE CASCADE,
  date date NOT NULL,
  impressions integer DEFAULT 0,
  reach integer DEFAULT 0,
  frequency numeric DEFAULT 0,
  clicks integer DEFAULT 0,
  link_clicks integer DEFAULT 0,
  ctr numeric DEFAULT 0,
  cpm numeric DEFAULT 0,
  cpc numeric DEFAULT 0,
  spend numeric DEFAULT 0,
  results integer DEFAULT 0,
  result_type text,
  cost_per_result numeric DEFAULT 0,
  roas numeric DEFAULT 0,
  video_views integer DEFAULT 0,
  video_thruplay integer DEFAULT 0,
  hook_rate numeric DEFAULT 0,
  hold_rate numeric DEFAULT 0,
  outbound_clicks integer DEFAULT 0,
  outbound_ctr numeric DEFAULT 0,
  landing_page_views integer DEFAULT 0,
  created_at timestamp with time zone DEFAULT now()
);

-- ai_insights table
CREATE TABLE ai_insights (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  client_id uuid REFERENCES clients(id) ON DELETE CASCADE,
  entity_type text NOT NULL,
  entity_id text NOT NULL,
  date_range_start date NOT NULL,
  date_range_end date NOT NULL,
  insight_text text NOT NULL,
  generated_at timestamp with time zone DEFAULT now()
);

-- Setup RLS (Row Level Security)

ALTER TABLE clients ENABLE ROW LEVEL SECURITY;
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE campaigns ENABLE ROW LEVEL SECURITY;
ALTER TABLE adsets ENABLE ROW LEVEL SECURITY;
ALTER TABLE ads ENABLE ROW LEVEL SECURITY;
ALTER TABLE metrics_daily ENABLE ROW LEVEL SECURITY;
ALTER TABLE ai_insights ENABLE ROW LEVEL SECURITY;

-- Policies for Admins (Admin sees everything)
CREATE POLICY "Admins can manage clients" ON clients FOR ALL USING (EXISTS (SELECT 1 FROM profiles WHERE profiles.id = auth.uid() AND profiles.role = 'admin'));
CREATE POLICY "Admins can manage profiles" ON profiles FOR ALL USING (EXISTS (SELECT 1 FROM profiles WHERE profiles.id = auth.uid() AND profiles.role = 'admin') OR id = auth.uid());
CREATE POLICY "Admins can manage campaigns" ON campaigns FOR ALL USING (EXISTS (SELECT 1 FROM profiles WHERE profiles.id = auth.uid() AND profiles.role = 'admin'));
CREATE POLICY "Admins can manage adsets" ON adsets FOR ALL USING (EXISTS (SELECT 1 FROM profiles WHERE profiles.id = auth.uid() AND profiles.role = 'admin'));
CREATE POLICY "Admins can manage ads" ON ads FOR ALL USING (EXISTS (SELECT 1 FROM profiles WHERE profiles.id = auth.uid() AND profiles.role = 'admin'));
CREATE POLICY "Admins can manage metrics" ON metrics_daily FOR ALL USING (EXISTS (SELECT 1 FROM profiles WHERE profiles.id = auth.uid() AND profiles.role = 'admin'));
CREATE POLICY "Admins can manage insights" ON ai_insights FOR ALL USING (EXISTS (SELECT 1 FROM profiles WHERE profiles.id = auth.uid() AND profiles.role = 'admin'));

-- Policies for Viewers (Viewer sees only their assigned client's data)
CREATE POLICY "Viewers can view their client" ON clients FOR SELECT USING (id IN (SELECT client_id FROM profiles WHERE id = auth.uid()));
CREATE POLICY "Viewers can view their own profile" ON profiles FOR SELECT USING (id = auth.uid());
CREATE POLICY "Viewers can view their client campaigns" ON campaigns FOR SELECT USING (client_id IN (SELECT client_id FROM profiles WHERE id = auth.uid()));
CREATE POLICY "Viewers can view their client adsets" ON adsets FOR SELECT USING (client_id IN (SELECT client_id FROM profiles WHERE id = auth.uid()));
CREATE POLICY "Viewers can view their client ads" ON ads FOR SELECT USING (client_id IN (SELECT client_id FROM profiles WHERE id = auth.uid()));
CREATE POLICY "Viewers can view their client metrics" ON metrics_daily FOR SELECT USING (client_id IN (SELECT client_id FROM profiles WHERE id = auth.uid()));
CREATE POLICY "Viewers can view their client insights" ON ai_insights FOR SELECT USING (client_id IN (SELECT client_id FROM profiles WHERE id = auth.uid()));

-- Policy to allow the user to create their own profile on signup or trigger it
CREATE FUNCTION public.handle_new_user() 
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, email, full_name, role)
  VALUES (new.id, new.email, new.raw_user_meta_data->>'full_name', COALESCE(new.raw_user_meta_data->>'role', 'viewer'));
  RETURN new;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE PROCEDURE public.handle_new_user();
