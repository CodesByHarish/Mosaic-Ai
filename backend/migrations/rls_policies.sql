-- ==============================================================================
-- MOSAIC AI - SUPABASE ROW LEVEL SECURITY (RLS) POLICIES
-- ==============================================================================
-- Apply these policies in Supabase SQL Editor after running Alembic migrations
-- when using hosted Supabase PostgreSQL.
-- All tenant-scoped tables restrict access to active members of the same
-- organization_id matching auth.uid() via profiles -> organization_members.
-- ==============================================================================

CREATE OR REPLACE FUNCTION public.is_org_member(target_org_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM organization_members om
    JOIN profiles p ON p.id = om.user_id
    WHERE om.organization_id = target_org_id
      AND om.status = 'ACTIVE'
      AND p.auth_user_id = auth.uid()::text
  );
$$;

CREATE OR REPLACE FUNCTION public.is_org_admin(target_org_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM organization_members om
    JOIN profiles p ON p.id = om.user_id
    WHERE om.organization_id = target_org_id
      AND om.status = 'ACTIVE'
      AND om.role = 'ADMIN'
      AND p.auth_user_id = auth.uid()::text
  );
$$;

ALTER TABLE organizations ENABLE ROW LEVEL SECURITY;
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE organization_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE organization_invitations ENABLE ROW LEVEL SECURITY;
ALTER TABLE recipients ENABLE ROW LEVEL SECURITY;
ALTER TABLE recipient_identities ENABLE ROW LEVEL SECURITY;
ALTER TABLE documents ENABLE ROW LEVEL SECURITY;
ALTER TABLE entities ENABLE ROW LEVEL SECURITY;
ALTER TABLE relationships ENABLE ROW LEVEL SECURITY;
ALTER TABLE public_sources ENABLE ROW LEVEL SECURITY;
ALTER TABLE disclosures ENABLE ROW LEVEL SECURITY;
ALTER TABLE disclosure_recipients ENABLE ROW LEVEL SECURITY;
ALTER TABLE disclosure_facts ENABLE ROW LEVEL SECURITY;
ALTER TABLE evaluations ENABLE ROW LEVEL SECURITY;
ALTER TABLE security_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE policies ENABLE ROW LEVEL SECURITY;
ALTER TABLE integrations ENABLE ROW LEVEL SECURITY;
ALTER TABLE audit_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;

-- Profiles: users can view and update only their own profile
CREATE POLICY profiles_self_select ON profiles
  FOR SELECT USING (auth_user_id = auth.uid()::text);
CREATE POLICY profiles_self_update ON profiles
  FOR UPDATE USING (auth_user_id = auth.uid()::text);

-- Organizations: visible to active members
CREATE POLICY org_member_select ON organizations
  FOR SELECT USING (public.is_org_member(id));
CREATE POLICY org_admin_update ON organizations
  FOR UPDATE USING (public.is_org_admin(id));

-- Organization Members: members can read; only admins can update roles (never self-escalate)
CREATE POLICY members_select ON organization_members
  FOR SELECT USING (public.is_org_member(organization_id));
CREATE POLICY members_admin_manage ON organization_members
  FOR ALL USING (public.is_org_admin(organization_id));

-- Tenant-scoped tables: isolate strictly by organization_id
CREATE POLICY recipients_tenant_iso ON recipients
  FOR ALL USING (public.is_org_member(organization_id));
CREATE POLICY recipient_identities_tenant_iso ON recipient_identities
  FOR ALL USING (public.is_org_member(organization_id));
CREATE POLICY documents_tenant_iso ON documents
  FOR ALL USING (public.is_org_member(organization_id));
CREATE POLICY entities_tenant_iso ON entities
  FOR ALL USING (public.is_org_member(organization_id));
CREATE POLICY relationships_tenant_iso ON relationships
  FOR ALL USING (public.is_org_member(organization_id));
CREATE POLICY public_sources_tenant_iso ON public_sources
  FOR ALL USING (public.is_org_member(organization_id));
CREATE POLICY disclosures_tenant_iso ON disclosures
  FOR ALL USING (public.is_org_member(organization_id));
CREATE POLICY disclosure_recipients_tenant_iso ON disclosure_recipients
  FOR ALL USING (public.is_org_member(organization_id));
CREATE POLICY disclosure_facts_tenant_iso ON disclosure_facts
  FOR ALL USING (public.is_org_member(organization_id));
CREATE POLICY evaluations_tenant_iso ON evaluations
  FOR ALL USING (public.is_org_member(organization_id));
CREATE POLICY security_events_tenant_iso ON security_events
  FOR ALL USING (public.is_org_member(organization_id));
CREATE POLICY policies_tenant_iso ON policies
  FOR ALL USING (public.is_org_member(organization_id));
CREATE POLICY integrations_tenant_iso ON integrations
  FOR ALL USING (public.is_org_member(organization_id));
CREATE POLICY audit_logs_tenant_iso ON audit_logs
  FOR SELECT USING (public.is_org_member(organization_id));
CREATE POLICY notifications_self_iso ON notifications
  FOR ALL USING (
    public.is_org_member(organization_id)
    AND user_id IN (SELECT id FROM profiles WHERE auth_user_id = auth.uid()::text)
  );
