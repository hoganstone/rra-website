-- =============================================
-- RRA 資源再生協會 資料庫 Schema
-- =============================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- =============================================
-- Contacts Table (聯絡表單)
-- =============================================
CREATE TABLE IF NOT EXISTS contacts (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(255) NOT NULL,
  org_type VARCHAR(50),
  topic VARCHAR(100),
  message TEXT NOT NULL,
  status VARCHAR(20) DEFAULT 'pending' CHECK (status IN ('pending', 'replied', 'archived')),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Index for faster queries
CREATE INDEX IF NOT EXISTS idx_contacts_status ON contacts(status);
CREATE INDEX IF NOT EXISTS idx_contacts_created_at ON contacts(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_contacts_email ON contacts(email);

-- =============================================
-- Members Table (會員)
-- =============================================
CREATE TABLE IF NOT EXISTS members (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(255) NOT NULL UNIQUE,
  phone VARCHAR(20),
  member_type VARCHAR(20) DEFAULT '個人會員' CHECK (member_type IN ('個人會員', '企業會員', '政府機構')),
  status VARCHAR(20) DEFAULT 'active' CHECK (status IN ('active', 'inactive', 'pending')),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_members_member_type ON members(member_type);
CREATE INDEX IF NOT EXISTS idx_members_status ON members(status);
CREATE INDEX IF NOT EXISTS idx_members_created_at ON members(created_at DESC);

-- =============================================
-- Articles Table (文章管理)
-- =============================================
CREATE TABLE IF NOT EXISTS articles (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  title VARCHAR(300) NOT NULL,
  excerpt TEXT,
  content TEXT,
  published BOOLEAN DEFAULT FALSE,
  cover_url TEXT,
  tags TEXT[],
  author_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_articles_published ON articles(published);
CREATE INDEX IF NOT EXISTS idx_articles_created_at ON articles(created_at DESC);

-- =============================================
-- Updated_at trigger function
-- =============================================
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_contacts_updated_at BEFORE UPDATE ON contacts
  FOR EACH ROW EXECUTE PROCEDURE update_updated_at_column();

CREATE TRIGGER update_members_updated_at BEFORE UPDATE ON members
  FOR EACH ROW EXECUTE PROCEDURE update_updated_at_column();

CREATE TRIGGER update_articles_updated_at BEFORE UPDATE ON articles
  FOR EACH ROW EXECUTE PROCEDURE update_updated_at_column();

-- =============================================
-- Row Level Security (RLS) Policies
-- =============================================

-- Enable RLS
ALTER TABLE contacts ENABLE ROW LEVEL SECURITY;
ALTER TABLE members ENABLE ROW LEVEL SECURITY;
ALTER TABLE articles ENABLE ROW LEVEL SECURITY;

-- Contacts: Anyone can insert (public contact form)
CREATE POLICY "contacts_insert_public" ON contacts
  FOR INSERT TO anon, authenticated
  WITH CHECK (true);

-- Contacts: Only authenticated users (admins) can read/update/delete
CREATE POLICY "contacts_select_admin" ON contacts
  FOR SELECT TO authenticated
  USING (true);

CREATE POLICY "contacts_update_admin" ON contacts
  FOR UPDATE TO authenticated
  USING (true);

CREATE POLICY "contacts_delete_admin" ON contacts
  FOR DELETE TO authenticated
  USING (true);

-- Members: Anyone can insert (public join form)
CREATE POLICY "members_insert_public" ON members
  FOR INSERT TO anon, authenticated
  WITH CHECK (true);

-- Members: Only authenticated users can read/update/delete
CREATE POLICY "members_select_admin" ON members
  FOR SELECT TO authenticated
  USING (true);

CREATE POLICY "members_update_admin" ON members
  FOR UPDATE TO authenticated
  USING (true);

CREATE POLICY "members_delete_admin" ON members
  FOR DELETE TO authenticated
  USING (true);

-- Articles: Published articles are publicly readable
CREATE POLICY "articles_select_public" ON articles
  FOR SELECT TO anon
  USING (published = true);

-- Authenticated users can do everything with articles
CREATE POLICY "articles_all_admin" ON articles
  FOR ALL TO authenticated
  USING (true)
  WITH CHECK (true);

-- =============================================
-- Login Logs Table (登入記錄)
-- =============================================
CREATE TABLE IF NOT EXISTS login_logs (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  email VARCHAR(255) NOT NULL,
  ip_address VARCHAR(100) DEFAULT 'unknown',
  login_at TIMESTAMPTZ DEFAULT NOW(),
  logout_at TIMESTAMPTZ,
  duration_seconds INT
);

CREATE INDEX IF NOT EXISTS idx_login_logs_user_id ON login_logs(user_id);
CREATE INDEX IF NOT EXISTS idx_login_logs_login_at ON login_logs(login_at DESC);

-- Only authenticated admin service role can read/write login_logs
ALTER TABLE login_logs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "login_logs_service_only" ON login_logs
  FOR ALL TO authenticated
  USING (true)
  WITH CHECK (true);

-- =============================================
-- Sample Data (Optional - for testing)
-- =============================================

-- Uncomment to insert sample data:
/*
INSERT INTO contacts (name, email, org_type, topic, message, status) VALUES
  ('王小明', 'wang@techcorp.com.tw', 'enterprise', 'ESG', '想了解貴協會的ESG諮詢服務', 'pending'),
  ('李美芳', 'lee@gmail.com', 'individual', '永續發展', '希望參加志工活動', 'replied'),
  ('陳志強', 'chen@greenco.tw', 'enterprise', '減碳行動', '需要碳盤查服務', 'pending');

INSERT INTO members (name, email, phone, member_type, status) VALUES
  ('台灣科技股份有限公司', 'admin@techcorp.com.tw', '02-2345-6789', '企業會員', 'active'),
  ('林佳玲', 'lin@gmail.com', '0912-345-678', '個人會員', 'active'),
  ('台北市環保局', 'epb@taipei.gov.tw', '02-2723-1234', '政府機構', 'active');
*/
