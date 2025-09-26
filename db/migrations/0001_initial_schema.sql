-- 0001_initial_schema.sql
--
-- Primary Postgres schema for the GYN platform running on Hasura/Nhost.
-- This migration creates core tenancy, user, and role tables that all other
-- modules depend on. Subsequent migrations will extend this foundation for
-- the role-specific domains (teachers, students, parents, providers, etc.).

BEGIN;

CREATE EXTENSION IF NOT EXISTS "pgcrypto";
CREATE EXTENSION IF NOT EXISTS "citext";

CREATE SCHEMA IF NOT EXISTS app;

-- ---------------------------------------------------------------------------
-- Enumerated types
-- ---------------------------------------------------------------------------

CREATE TYPE app.role_code AS ENUM (
  'provider_owner',
  'provider_staff',
  'school_admin',
  'teacher',
  'student',
  'parent',
  'admissions_officer',
  'individual',
  'concierge_agent',
  'partner',
  'staff',
  'alumni'
);

CREATE TYPE app.tenant_type AS ENUM (
  'platform',
  'school',
  'partner',
  'demo'
);

CREATE TYPE app.subscription_status AS ENUM (
  'trial',
  'active',
  'past_due',
  'canceled'
);

CREATE TYPE app.account_status AS ENUM (
  'invited',
  'active',
  'suspended',
  'deactivated'
);

CREATE TYPE app.invitation_status AS ENUM (
  'pending',
  'accepted',
  'expired',
  'revoked'
);

CREATE TYPE app.assignment_status AS ENUM (
  'draft',
  'published',
  'archived'
);

CREATE TYPE app.submission_status AS ENUM (
  'pending',
  'submitted',
  'graded',
  'late'
);

CREATE TYPE app.attendance_status AS ENUM (
  'present',
  'absent',
  'late',
  'excused'
);

CREATE TYPE app.application_status AS ENUM (
  'applied',
  'reviewing',
  'interview',
  'accepted',
  'rejected',
  'waitlisted',
  'enrolled'
);

CREATE TYPE app.priority_level AS ENUM (
  'low',
  'medium',
  'high',
  'critical'
);

CREATE TYPE app.support_status AS ENUM (
  'open',
  'in_progress',
  'waiting',
  'resolved',
  'closed'
);

CREATE TYPE app.mood_level AS ENUM (
  'happy',
  'neutral',
  'stressed',
  'sad',
  'angry'
);

CREATE TYPE app.module_code AS ENUM (
  'dashboard',
  'schools',
  'tools',
  'communication',
  'concierge',
  'directories',
  'system_settings',
  'teacher_dashboard',
  'student_portal',
  'parent_portal',
  'admissions',
  'marketplace',
  'studio',
  'media',
  'gamification',
  'leisure',
  'lifestyle',
  'hobbies',
  'knowledge',
  'sports',
  'religion',
  'services'
);

-- ---------------------------------------------------------------------------
-- Core tenancy tables
-- ---------------------------------------------------------------------------

CREATE TABLE app.tenants (
  id                 uuid                     PRIMARY KEY DEFAULT gen_random_uuid(),
  slug               citext                   NOT NULL UNIQUE,
  name               text                     NOT NULL,
  type               app.tenant_type          NOT NULL DEFAULT 'school',
  status             text                     NOT NULL DEFAULT 'active',
  plan_code          text,
  plan_version       integer,
  subscription_status app.subscription_status NOT NULL DEFAULT 'trial',
  timezone           text,
  country_code       text,
  currency_code      text,
  settings           jsonb                    NOT NULL DEFAULT '{}'::jsonb,
  created_at         timestamptz              NOT NULL DEFAULT now(),
  updated_at         timestamptz              NOT NULL DEFAULT now(),
  CONSTRAINT tenants_slug_length CHECK (char_length(slug::text) BETWEEN 3 AND 63)
);

CREATE TABLE app.tenant_modules (
  tenant_id   uuid          NOT NULL REFERENCES app.tenants(id) ON DELETE CASCADE,
  module_code app.module_code NOT NULL,
  is_enabled  boolean       NOT NULL DEFAULT true,
  config      jsonb         NOT NULL DEFAULT '{}'::jsonb,
  enabled_at  timestamptz   DEFAULT now(),
  disabled_at timestamptz,
  PRIMARY KEY (tenant_id, module_code)
);

CREATE TABLE app.tenant_domains (
  id            uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id     uuid        NOT NULL REFERENCES app.tenants(id) ON DELETE CASCADE,
  domain        citext      NOT NULL,
  is_primary    boolean     NOT NULL DEFAULT false,
  ssl_status    text,
  verification  jsonb       NOT NULL DEFAULT '{}'::jsonb,
  created_at    timestamptz NOT NULL DEFAULT now(),
  UNIQUE (tenant_id, domain)
);

CREATE TABLE app.tenant_branding (
  tenant_id     uuid        PRIMARY KEY REFERENCES app.tenants(id) ON DELETE CASCADE,
  logo_url      text,
  colors        jsonb       NOT NULL DEFAULT '{}'::jsonb,
  typography    jsonb       NOT NULL DEFAULT '{}'::jsonb,
  theme_preset  text,
  accessibility jsonb       NOT NULL DEFAULT '{}'::jsonb,
  updated_at    timestamptz NOT NULL DEFAULT now()
);

-- ---------------------------------------------------------------------------
-- Role catalog & user accounting
-- ---------------------------------------------------------------------------

CREATE TABLE app.roles (
  code        app.role_code PRIMARY KEY,
  name        text          NOT NULL,
  description text,
  scope       text          NOT NULL DEFAULT 'tenant'
);

INSERT INTO app.roles (code, name, description, scope) VALUES
  ('provider_owner', 'Provider Owner', 'Platform owner with global administration rights', 'platform'),
  ('provider_staff', 'Provider Staff', 'Provider-level operator with scoped permissions', 'platform'),
  ('school_admin', 'School Administrator', 'Manages a tenant school and its configuration', 'tenant'),
  ('teacher', 'Teacher', 'Instructional staff with classroom management tools', 'tenant'),
  ('student', 'Student', 'Learner account with coursework access', 'tenant'),
  ('parent', 'Parent / Guardian', 'Family account with student oversight', 'tenant'),
  ('admissions_officer', 'Admissions Officer', 'Manages applicants and enrollment pipeline', 'tenant'),
  ('individual', 'Individual', 'Unaffiliated individual user', 'tenant'),
  ('concierge_agent', 'Concierge Agent', 'AI/Concierge operators and supervisors', 'platform'),
  ('partner', 'Partner', 'External partner or vendor access', 'tenant'),
  ('staff', 'Staff', 'Non-instructional staff roles', 'tenant'),
  ('alumni', 'Alumni', 'Former student with limited access', 'tenant')
ON CONFLICT DO NOTHING;

CREATE TABLE app.users (
  id                uuid             PRIMARY KEY DEFAULT gen_random_uuid(),
  auth_user_id      uuid             NOT NULL UNIQUE REFERENCES auth.users(id) ON DELETE CASCADE,
  primary_tenant_id uuid             REFERENCES app.tenants(id) ON DELETE SET NULL,
  default_role      app.role_code    NOT NULL DEFAULT 'individual',
  display_name      text,
  given_name        text,
  family_name       text,
  email             citext           NOT NULL,
  phone             text,
  avatar_url        text,
  locale            text,
  timezone          text,
  status            app.account_status NOT NULL DEFAULT 'active',
  metadata          jsonb            NOT NULL DEFAULT '{}'::jsonb,
  created_at        timestamptz      NOT NULL DEFAULT now(),
  updated_at        timestamptz      NOT NULL DEFAULT now(),
  UNIQUE (email, primary_tenant_id)
);

CREATE TABLE app.user_profiles (
  user_id     uuid  PRIMARY KEY REFERENCES app.users(id) ON DELETE CASCADE,
  bio         text,
  job_title   text,
  headline    text,
  address     jsonb NOT NULL DEFAULT '{}'::jsonb,
  social      jsonb NOT NULL DEFAULT '{}'::jsonb,
  preferences jsonb NOT NULL DEFAULT '{}'::jsonb,
  metadata    jsonb NOT NULL DEFAULT '{}'::jsonb,
  updated_at  timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE app.tenant_memberships (
  id             uuid               PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id      uuid               NOT NULL REFERENCES app.tenants(id) ON DELETE CASCADE,
  user_id        uuid               NOT NULL REFERENCES app.users(id) ON DELETE CASCADE,
  default_role   app.role_code      NOT NULL,
  title          text,
  department     text,
  status         app.account_status NOT NULL DEFAULT 'active',
  joined_at      timestamptz        NOT NULL DEFAULT now(),
  exited_at      timestamptz,
  metadata       jsonb              NOT NULL DEFAULT '{}'::jsonb,
  UNIQUE (tenant_id, user_id)
);

CREATE TABLE app.user_roles (
  tenant_membership_id uuid        NOT NULL REFERENCES app.tenant_memberships(id) ON DELETE CASCADE,
  role_code            app.role_code NOT NULL,
  assigned_by          uuid REFERENCES app.users(id) ON DELETE SET NULL,
  assigned_at          timestamptz   NOT NULL DEFAULT now(),
  PRIMARY KEY (tenant_membership_id, role_code)
);

CREATE TABLE app.user_preferences (
  user_id         uuid        PRIMARY KEY REFERENCES app.users(id) ON DELETE CASCADE,
  notification    jsonb       NOT NULL DEFAULT '{}'::jsonb,
  grading         jsonb       NOT NULL DEFAULT '{}'::jsonb,
  accessibility   jsonb       NOT NULL DEFAULT '{}'::jsonb,
  concierge       jsonb       NOT NULL DEFAULT '{}'::jsonb,
  locale_override text,
  timezone_override text,
  updated_at      timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE app.user_invitations (
  id            uuid                 PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id     uuid                 REFERENCES app.tenants(id) ON DELETE CASCADE,
  email         citext               NOT NULL,
  role_code     app.role_code        NOT NULL,
  invited_by    uuid                 REFERENCES app.users(id) ON DELETE SET NULL,
  status        app.invitation_status NOT NULL DEFAULT 'pending',
  token         text                 NOT NULL,
  message       text,
  metadata      jsonb                NOT NULL DEFAULT '{}'::jsonb,
  expires_at    timestamptz,
  created_at    timestamptz          NOT NULL DEFAULT now(),
  accepted_at   timestamptz,
  UNIQUE (tenant_id, email, role_code) WHERE status = 'pending'
);

CREATE TABLE app.audit_logs (
  id           uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id    uuid        REFERENCES app.tenants(id) ON DELETE SET NULL,
  user_id      uuid        REFERENCES app.users(id) ON DELETE SET NULL,
  actor_type   text        NOT NULL DEFAULT 'user',
  event_type   text        NOT NULL,
  entity_table text,
  entity_id    uuid,
  payload      jsonb       NOT NULL DEFAULT '{}'::jsonb,
  ip_address   inet,
  user_agent   text,
  occurred_at  timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX audit_logs_tenant_event_idx ON app.audit_logs (tenant_id, event_type, occurred_at DESC);

-- ---------------------------------------------------------------------------
-- Academic structure
-- ---------------------------------------------------------------------------

CREATE TABLE app.school_profiles (
  tenant_id          uuid        PRIMARY KEY REFERENCES app.tenants(id) ON DELETE CASCADE,
  short_name         text,
  legal_name         text,
  district           text,
  contact_email      citext,
  contact_phone      text,
  website_url        text,
  enrollment_capacity integer,
  accreditation      text,
  grade_levels       text[]      NOT NULL DEFAULT '{}',
  calendar_settings  jsonb       NOT NULL DEFAULT '{}'::jsonb,
  analytics          jsonb       NOT NULL DEFAULT '{}'::jsonb,
  updated_at         timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE app.campuses (
  id           uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id    uuid        NOT NULL REFERENCES app.tenants(id) ON DELETE CASCADE,
  name         text        NOT NULL,
  code         text,
  address      jsonb       NOT NULL DEFAULT '{}'::jsonb,
  timezone     text,
  principal_id uuid        REFERENCES app.users(id) ON DELETE SET NULL,
  metadata     jsonb       NOT NULL DEFAULT '{}'::jsonb,
  created_at   timestamptz NOT NULL DEFAULT now(),
  updated_at   timestamptz NOT NULL DEFAULT now(),
  UNIQUE (tenant_id, code)
);

CREATE TABLE app.academic_terms (
  id         uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id  uuid        NOT NULL REFERENCES app.tenants(id) ON DELETE CASCADE,
  name       text        NOT NULL,
  code       text,
  start_date date        NOT NULL,
  end_date   date        NOT NULL,
  is_active  boolean     NOT NULL DEFAULT false,
  metadata   jsonb       NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (tenant_id, code),
  CHECK (start_date <= end_date)
);

CREATE TABLE app.departments (
  id          uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id   uuid        NOT NULL REFERENCES app.tenants(id) ON DELETE CASCADE,
  name        text        NOT NULL,
  code        text,
  head_id     uuid        REFERENCES app.users(id) ON DELETE SET NULL,
  metadata    jsonb       NOT NULL DEFAULT '{}'::jsonb,
  created_at  timestamptz NOT NULL DEFAULT now(),
  UNIQUE (tenant_id, code)
);

CREATE TABLE app.academic_programs (
  id            uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id     uuid        NOT NULL REFERENCES app.tenants(id) ON DELETE CASCADE,
  department_id uuid        REFERENCES app.departments(id) ON DELETE SET NULL,
  name          text        NOT NULL,
  code          text,
  grade_range   int4range,
  description   text,
  metadata      jsonb       NOT NULL DEFAULT '{}'::jsonb,
  created_at    timestamptz NOT NULL DEFAULT now(),
  UNIQUE (tenant_id, code)
);

CREATE TABLE app.courses (
  id            uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id     uuid        NOT NULL REFERENCES app.tenants(id) ON DELETE CASCADE,
  program_id    uuid        REFERENCES app.academic_programs(id) ON DELETE SET NULL,
  department_id uuid        REFERENCES app.departments(id) ON DELETE SET NULL,
  code          text        NOT NULL,
  title         text        NOT NULL,
  description   text,
  subject_area  text,
  grade_level   text,
  credits       numeric(4,2),
  pacing_guide  jsonb       NOT NULL DEFAULT '{}'::jsonb,
  metadata      jsonb       NOT NULL DEFAULT '{}'::jsonb,
  created_at    timestamptz NOT NULL DEFAULT now(),
  updated_at    timestamptz NOT NULL DEFAULT now(),
  UNIQUE (tenant_id, code)
);

CREATE TABLE app.sections (
  id           uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  course_id    uuid        NOT NULL REFERENCES app.courses(id) ON DELETE CASCADE,
  tenant_id    uuid        NOT NULL REFERENCES app.tenants(id) ON DELETE CASCADE,
  term_id      uuid        REFERENCES app.academic_terms(id) ON DELETE SET NULL,
  campus_id    uuid        REFERENCES app.campuses(id) ON DELETE SET NULL,
  code         text,
  title        text,
  teacher_id   uuid        REFERENCES app.users(id) ON DELETE SET NULL,
  capacity     integer,
  schedule     jsonb       NOT NULL DEFAULT '{}'::jsonb,
  analytics    jsonb       NOT NULL DEFAULT '{}'::jsonb,
  created_at   timestamptz NOT NULL DEFAULT now(),
  updated_at   timestamptz NOT NULL DEFAULT now(),
  UNIQUE (course_id, code)
);

CREATE TABLE app.section_meetings (
  id          uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  section_id  uuid        NOT NULL REFERENCES app.sections(id) ON DELETE CASCADE,
  weekday     smallint    NOT NULL CHECK (weekday BETWEEN 0 AND 6),
  start_time  time        NOT NULL,
  end_time    time        NOT NULL,
  location    text,
  metadata    jsonb       NOT NULL DEFAULT '{}'::jsonb,
  UNIQUE (section_id, weekday, start_time, end_time)
);

CREATE TABLE app.section_roster (
  section_id uuid        NOT NULL REFERENCES app.sections(id) ON DELETE CASCADE,
  student_id uuid        NOT NULL REFERENCES app.users(id) ON DELETE CASCADE,
  status     text        NOT NULL DEFAULT 'enrolled',
  enrolled_at timestamptz NOT NULL DEFAULT now(),
  exited_at  timestamptz,
  metadata   jsonb       NOT NULL DEFAULT '{}'::jsonb,
  PRIMARY KEY (section_id, student_id)
);

CREATE TABLE app.section_groups (
  id           uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  section_id   uuid        NOT NULL REFERENCES app.sections(id) ON DELETE CASCADE,
  name         text        NOT NULL,
  group_type   text,
  seating_chart jsonb      NOT NULL DEFAULT '{}'::jsonb,
  metadata     jsonb       NOT NULL DEFAULT '{}'::jsonb,
  created_at   timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE app.section_group_members (
  group_id   uuid        NOT NULL REFERENCES app.section_groups(id) ON DELETE CASCADE,
  student_id uuid        NOT NULL REFERENCES app.users(id) ON DELETE CASCADE,
  role       text,
  joined_at  timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (group_id, student_id)
);

-- ---------------------------------------------------------------------------
-- People & role-specific profiles
-- ---------------------------------------------------------------------------

CREATE TABLE app.teacher_profiles (
  user_id              uuid        PRIMARY KEY REFERENCES app.users(id) ON DELETE CASCADE,
  tenant_id            uuid        NOT NULL REFERENCES app.tenants(id) ON DELETE CASCADE,
  employee_number      text,
  department_id        uuid        REFERENCES app.departments(id) ON DELETE SET NULL,
  bio                  text,
  hire_date            date,
  certifications       jsonb       NOT NULL DEFAULT '[]'::jsonb,
  specialties          text[]      NOT NULL DEFAULT '{}',
  schedule_preferences jsonb       NOT NULL DEFAULT '{}'::jsonb,
  analytics            jsonb       NOT NULL DEFAULT '{}'::jsonb,
  created_at           timestamptz NOT NULL DEFAULT now(),
  updated_at           timestamptz NOT NULL DEFAULT now(),
  UNIQUE (tenant_id, employee_number)
);

CREATE TABLE app.student_profiles (
  user_id         uuid        PRIMARY KEY REFERENCES app.users(id) ON DELETE CASCADE,
  tenant_id       uuid        NOT NULL REFERENCES app.tenants(id) ON DELETE CASCADE,
  student_number  text,
  grade_level     text,
  program_id      uuid        REFERENCES app.academic_programs(id) ON DELETE SET NULL,
  cohort          text,
  counselor_id    uuid        REFERENCES app.users(id) ON DELETE SET NULL,
  gpa             numeric(4,2),
  credits_earned  numeric(5,2),
  graduation_plan jsonb       NOT NULL DEFAULT '{}'::jsonb,
  attendance_rate numeric(5,2),
  risk_score      numeric(5,2),
  wellness_trend  jsonb       NOT NULL DEFAULT '{}'::jsonb,
  badges          jsonb       NOT NULL DEFAULT '[]'::jsonb,
  created_at      timestamptz NOT NULL DEFAULT now(),
  updated_at      timestamptz NOT NULL DEFAULT now(),
  UNIQUE (tenant_id, student_number)
);

CREATE TABLE app.parent_profiles (
  user_id                    uuid        PRIMARY KEY REFERENCES app.users(id) ON DELETE CASCADE,
  tenant_id                  uuid        NOT NULL REFERENCES app.tenants(id) ON DELETE CASCADE,
  relationship               text,
  occupation                 text,
  employer                   text,
  preferred_contact_method   text,
  communication_preferences  jsonb       NOT NULL DEFAULT '{}'::jsonb,
  verified                   boolean     NOT NULL DEFAULT false,
  engagement_metrics         jsonb       NOT NULL DEFAULT '{}'::jsonb,
  created_at                 timestamptz NOT NULL DEFAULT now(),
  updated_at                 timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE app.staff_profiles (
  user_id        uuid        PRIMARY KEY REFERENCES app.users(id) ON DELETE CASCADE,
  tenant_id      uuid        NOT NULL REFERENCES app.tenants(id) ON DELETE CASCADE,
  staff_number   text,
  department_id  uuid        REFERENCES app.departments(id) ON DELETE SET NULL,
  role_title     text,
  employment_type text,
  hire_date      date,
  supervisor_id  uuid        REFERENCES app.users(id) ON DELETE SET NULL,
  metadata       jsonb       NOT NULL DEFAULT '{}'::jsonb,
  created_at     timestamptz NOT NULL DEFAULT now(),
  updated_at     timestamptz NOT NULL DEFAULT now(),
  UNIQUE (tenant_id, staff_number)
);

CREATE TABLE app.partner_profiles (
  id               uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id        uuid        NOT NULL REFERENCES app.tenants(id) ON DELETE CASCADE,
  organization_name text       NOT NULL,
  contact_name     text,
  contact_email    citext,
  contact_phone    text,
  partnership_type text,
  status           text        NOT NULL DEFAULT 'active',
  metadata         jsonb       NOT NULL DEFAULT '{}'::jsonb,
  created_at       timestamptz NOT NULL DEFAULT now(),
  updated_at       timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE app.alumni_profiles (
  user_id                uuid        PRIMARY KEY REFERENCES app.users(id) ON DELETE CASCADE,
  tenant_id              uuid        NOT NULL REFERENCES app.tenants(id) ON DELETE CASCADE,
  graduation_year        integer,
  current_city           text,
  occupation             text,
  employer               text,
  engagement_preferences jsonb       NOT NULL DEFAULT '{}'::jsonb,
  metadata               jsonb       NOT NULL DEFAULT '{}'::jsonb,
  created_at             timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE app.student_guardians (
  student_id  uuid        NOT NULL REFERENCES app.student_profiles(user_id) ON DELETE CASCADE,
  parent_id   uuid        NOT NULL REFERENCES app.parent_profiles(user_id) ON DELETE CASCADE,
  relationship text,
  legal_custody boolean   NOT NULL DEFAULT false,
  primary_guardian boolean NOT NULL DEFAULT false,
  communication_preferences jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at  timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (student_id, parent_id)
);

CREATE TABLE app.student_support_plans (
  id           uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id   uuid        NOT NULL REFERENCES app.student_profiles(user_id) ON DELETE CASCADE,
  tenant_id    uuid        NOT NULL REFERENCES app.tenants(id) ON DELETE CASCADE,
  plan_type    text        NOT NULL,
  goals        jsonb       NOT NULL DEFAULT '[]'::jsonb,
  interventions jsonb      NOT NULL DEFAULT '[]'::jsonb,
  owner_id     uuid        REFERENCES app.users(id) ON DELETE SET NULL,
  status       text        NOT NULL DEFAULT 'active',
  created_at   timestamptz NOT NULL DEFAULT now(),
  updated_at   timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE app.teacher_goals (
  id              uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  teacher_id      uuid        NOT NULL REFERENCES app.teacher_profiles(user_id) ON DELETE CASCADE,
  tenant_id       uuid        NOT NULL REFERENCES app.tenants(id) ON DELETE CASCADE,
  title           text        NOT NULL,
  description     text,
  target_date     date,
  status          text        NOT NULL DEFAULT 'in_progress',
  progress        numeric(5,2) NOT NULL DEFAULT 0,
  evidence        jsonb       NOT NULL DEFAULT '[]'::jsonb,
  created_at      timestamptz NOT NULL DEFAULT now(),
  updated_at      timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE app.teacher_evaluations (
  id            uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  teacher_id    uuid        NOT NULL REFERENCES app.teacher_profiles(user_id) ON DELETE CASCADE,
  observer_id   uuid        REFERENCES app.users(id) ON DELETE SET NULL,
  observation_date date     NOT NULL,
  ratings       jsonb       NOT NULL DEFAULT '{}'::jsonb,
  feedback      text,
  artifacts     jsonb       NOT NULL DEFAULT '[]'::jsonb,
  created_at    timestamptz NOT NULL DEFAULT now()
);

-- ---------------------------------------------------------------------------
-- Learning & assessment
-- ---------------------------------------------------------------------------

CREATE TABLE app.rubrics (
  id            uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id     uuid        NOT NULL REFERENCES app.tenants(id) ON DELETE CASCADE,
  title         text        NOT NULL,
  description   text,
  criteria      jsonb       NOT NULL DEFAULT '[]'::jsonb,
  shared        boolean     NOT NULL DEFAULT false,
  created_by    uuid        REFERENCES app.users(id) ON DELETE SET NULL,
  created_at    timestamptz NOT NULL DEFAULT now(),
  updated_at    timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE app.assignment_templates (
  id             uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id      uuid        NOT NULL REFERENCES app.tenants(id) ON DELETE CASCADE,
  creator_id     uuid        REFERENCES app.users(id) ON DELETE SET NULL,
  title          text        NOT NULL,
  description    text,
  body           jsonb       NOT NULL DEFAULT '{}'::jsonb,
  rubric_snapshot jsonb,
  metadata       jsonb       NOT NULL DEFAULT '{}'::jsonb,
  usage_count    integer     NOT NULL DEFAULT 0,
  created_at     timestamptz NOT NULL DEFAULT now(),
  updated_at     timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE app.assignments (
  id              uuid                 PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id       uuid                 NOT NULL REFERENCES app.tenants(id) ON DELETE CASCADE,
  section_id      uuid                 REFERENCES app.sections(id) ON DELETE SET NULL,
  title           text                 NOT NULL,
  instructions    text,
  status          app.assignment_status NOT NULL DEFAULT 'draft',
  due_at          timestamptz,
  publish_at      timestamptz,
  close_at        timestamptz,
  points          numeric(6,2),
  grading_type    text,
  template_id     uuid                 REFERENCES app.assignment_templates(id) ON DELETE SET NULL,
  rubric_id       uuid                 REFERENCES app.rubrics(id) ON DELETE SET NULL,
  rubric_snapshot jsonb,
  differentiation jsonb                NOT NULL DEFAULT '{}'::jsonb,
  visibility      jsonb                NOT NULL DEFAULT '{}'::jsonb,
  created_by      uuid                 REFERENCES app.users(id) ON DELETE SET NULL,
  created_at      timestamptz          NOT NULL DEFAULT now(),
  updated_at      timestamptz          NOT NULL DEFAULT now()
);

CREATE TABLE app.assignment_submissions (
  id             uuid                 PRIMARY KEY DEFAULT gen_random_uuid(),
  assignment_id  uuid                 NOT NULL REFERENCES app.assignments(id) ON DELETE CASCADE,
  student_id     uuid                 NOT NULL REFERENCES app.users(id) ON DELETE CASCADE,
  status         app.submission_status NOT NULL DEFAULT 'pending',
  submitted_at   timestamptz,
  content        text,
  payload        jsonb                NOT NULL DEFAULT '{}'::jsonb,
  graded_at      timestamptz,
  grader_id      uuid                 REFERENCES app.users(id) ON DELETE SET NULL,
  score          numeric(6,2),
  max_points     numeric(6,2),
  feedback       text,
  metadata       jsonb                NOT NULL DEFAULT '{}'::jsonb,
  UNIQUE (assignment_id, student_id)
);

CREATE TABLE app.submission_feedback (
  id             uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  submission_id  uuid        NOT NULL REFERENCES app.assignment_submissions(id) ON DELETE CASCADE,
  author_id      uuid        REFERENCES app.users(id) ON DELETE SET NULL,
  body           text        NOT NULL,
  category       text,
  created_at     timestamptz NOT NULL DEFAULT now(),
  metadata       jsonb       NOT NULL DEFAULT '{}'::jsonb
);

CREATE TABLE app.gradebook_categories (
  id          uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  section_id  uuid        NOT NULL REFERENCES app.sections(id) ON DELETE CASCADE,
  title       text        NOT NULL,
  weight      numeric(5,2) NOT NULL DEFAULT 1.0,
  drop_lowest integer     NOT NULL DEFAULT 0,
  metadata    jsonb       NOT NULL DEFAULT '{}'::jsonb,
  created_at  timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE app.grade_scales (
  id          uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id   uuid        NOT NULL REFERENCES app.tenants(id) ON DELETE CASCADE,
  name        text        NOT NULL,
  thresholds  jsonb       NOT NULL,
  created_by  uuid        REFERENCES app.users(id) ON DELETE SET NULL,
  created_at  timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE app.gradebook_entries (
  id             uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  section_id     uuid        NOT NULL REFERENCES app.sections(id) ON DELETE CASCADE,
  assignment_id  uuid        REFERENCES app.assignments(id) ON DELETE SET NULL,
  submission_id  uuid        REFERENCES app.assignment_submissions(id) ON DELETE SET NULL,
  student_id     uuid        NOT NULL REFERENCES app.users(id) ON DELETE CASCADE,
  category_id    uuid        REFERENCES app.gradebook_categories(id) ON DELETE SET NULL,
  score          numeric(6,2),
  max_points     numeric(6,2),
  graded_at      timestamptz NOT NULL DEFAULT now(),
  graded_by      uuid        REFERENCES app.users(id) ON DELETE SET NULL,
  feedback       text,
  metadata       jsonb       NOT NULL DEFAULT '{}'::jsonb,
  UNIQUE (section_id, assignment_id, student_id)
);

CREATE TABLE app.gradebook_snapshots (
  id          uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  section_id  uuid        NOT NULL REFERENCES app.sections(id) ON DELETE CASCADE,
  captured_at timestamptz NOT NULL DEFAULT now(),
  metrics     jsonb       NOT NULL DEFAULT '{}'::jsonb,
  created_by  uuid        REFERENCES app.users(id) ON DELETE SET NULL
);

-- ---------------------------------------------------------------------------
-- Attendance, wellness, and alerts
-- ---------------------------------------------------------------------------

CREATE TABLE app.attendance_sessions (
  id            uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  section_id    uuid        NOT NULL REFERENCES app.sections(id) ON DELETE CASCADE,
  tenant_id     uuid        NOT NULL REFERENCES app.tenants(id) ON DELETE CASCADE,
  session_date  date        NOT NULL,
  schedule_slot text,
  taken_by      uuid        REFERENCES app.users(id) ON DELETE SET NULL,
  locked        boolean     NOT NULL DEFAULT false,
  metadata      jsonb       NOT NULL DEFAULT '{}'::jsonb,
  created_at    timestamptz NOT NULL DEFAULT now(),
  UNIQUE (section_id, session_date, schedule_slot)
);

CREATE TABLE app.attendance_records (
  id                    uuid                 PRIMARY KEY DEFAULT gen_random_uuid(),
  attendance_session_id uuid                 NOT NULL REFERENCES app.attendance_sessions(id) ON DELETE CASCADE,
  student_id            uuid                 NOT NULL REFERENCES app.users(id) ON DELETE CASCADE,
  status                app.attendance_status NOT NULL,
  reason                text,
  recorded_at           timestamptz          NOT NULL DEFAULT now(),
  recorded_by           uuid                 REFERENCES app.users(id) ON DELETE SET NULL,
  metadata              jsonb                NOT NULL DEFAULT '{}'::jsonb,
  UNIQUE (attendance_session_id, student_id)
);

CREATE TABLE app.attendance_reports (
  id          uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id   uuid        NOT NULL REFERENCES app.tenants(id) ON DELETE CASCADE,
  student_id  uuid        REFERENCES app.users(id) ON DELETE SET NULL,
  period      daterange   NOT NULL,
  metrics     jsonb       NOT NULL DEFAULT '{}'::jsonb,
  generated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE app.student_wellness_logs (
  id           uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id   uuid        NOT NULL REFERENCES app.student_profiles(user_id) ON DELETE CASCADE,
  tenant_id    uuid        NOT NULL REFERENCES app.tenants(id) ON DELETE CASCADE,
  mood         app.mood_level NOT NULL,
  note         text,
  captured_by  uuid        REFERENCES app.users(id) ON DELETE SET NULL,
  captured_at  timestamptz NOT NULL DEFAULT now(),
  metadata     jsonb       NOT NULL DEFAULT '{}'::jsonb
);

CREATE TABLE app.student_risk_indicators (
  id           uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id   uuid        NOT NULL REFERENCES app.student_profiles(user_id) ON DELETE CASCADE,
  tenant_id    uuid        NOT NULL REFERENCES app.tenants(id) ON DELETE CASCADE,
  indicator    text        NOT NULL,
  score        numeric(6,2),
  status       text        NOT NULL DEFAULT 'open',
  details      jsonb       NOT NULL DEFAULT '{}'::jsonb,
  created_at   timestamptz NOT NULL DEFAULT now(),
  resolved_at  timestamptz
);

CREATE TABLE app.student_alerts (
  id           uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id    uuid        NOT NULL REFERENCES app.tenants(id) ON DELETE CASCADE,
  student_id   uuid        REFERENCES app.student_profiles(user_id) ON DELETE CASCADE,
  alert_type   text        NOT NULL,
  severity     app.priority_level NOT NULL DEFAULT 'medium',
  source       text,
  payload      jsonb       NOT NULL DEFAULT '{}'::jsonb,
  acknowledged boolean     NOT NULL DEFAULT false,
  created_at   timestamptz NOT NULL DEFAULT now(),
  acknowledged_at timestamptz,
  acknowledged_by uuid     REFERENCES app.users(id) ON DELETE SET NULL
);

-- ---------------------------------------------------------------------------
-- Curriculum, planning, and instructional resources
-- ---------------------------------------------------------------------------

CREATE TABLE app.curriculum_standards (
  id           uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id    uuid        NOT NULL REFERENCES app.tenants(id) ON DELETE CASCADE,
  code         text        NOT NULL,
  description  text,
  subject_area text,
  grade_level  text,
  metadata     jsonb       NOT NULL DEFAULT '{}'::jsonb,
  created_at   timestamptz NOT NULL DEFAULT now(),
  updated_at   timestamptz NOT NULL DEFAULT now(),
  UNIQUE (tenant_id, code)
);

CREATE TABLE app.lessons (
  id            uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id     uuid        NOT NULL REFERENCES app.tenants(id) ON DELETE CASCADE,
  section_id    uuid        REFERENCES app.sections(id) ON DELETE SET NULL,
  title         text        NOT NULL,
  scheduled_date date,
  objectives    jsonb       NOT NULL DEFAULT '[]'::jsonb,
  activities    jsonb       NOT NULL DEFAULT '[]'::jsonb,
  resources     jsonb       NOT NULL DEFAULT '[]'::jsonb,
  created_by    uuid        REFERENCES app.users(id) ON DELETE SET NULL,
  created_at    timestamptz NOT NULL DEFAULT now(),
  updated_at    timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE app.lesson_standards (
  lesson_id   uuid        NOT NULL REFERENCES app.lessons(id) ON DELETE CASCADE,
  standard_id uuid        NOT NULL REFERENCES app.curriculum_standards(id) ON DELETE CASCADE,
  PRIMARY KEY (lesson_id, standard_id)
);

CREATE TABLE app.resource_folders (
  id          uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id   uuid        NOT NULL REFERENCES app.tenants(id) ON DELETE CASCADE,
  name        text        NOT NULL,
  parent_id   uuid        REFERENCES app.resource_folders(id) ON DELETE CASCADE,
  created_by  uuid        REFERENCES app.users(id) ON DELETE SET NULL,
  metadata    jsonb       NOT NULL DEFAULT '{}'::jsonb,
  created_at  timestamptz NOT NULL DEFAULT now(),
  UNIQUE (tenant_id, parent_id, name)
);

CREATE TABLE app.resources (
  id           uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id    uuid        NOT NULL REFERENCES app.tenants(id) ON DELETE CASCADE,
  folder_id    uuid        REFERENCES app.resource_folders(id) ON DELETE SET NULL,
  title        text        NOT NULL,
  description  text,
  resource_type text       NOT NULL,
  tags         text[]      NOT NULL DEFAULT '{}',
  url          text,
  file_id      uuid,
  owner_id     uuid        REFERENCES app.users(id) ON DELETE SET NULL,
  visibility   text        NOT NULL DEFAULT 'private',
  metadata     jsonb       NOT NULL DEFAULT '{}'::jsonb,
  created_at   timestamptz NOT NULL DEFAULT now(),
  updated_at   timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE app.resource_access_logs (
  id          uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  resource_id uuid        NOT NULL REFERENCES app.resources(id) ON DELETE CASCADE,
  user_id     uuid        REFERENCES app.users(id) ON DELETE SET NULL,
  action      text        NOT NULL,
  occurred_at timestamptz NOT NULL DEFAULT now(),
  metadata    jsonb       NOT NULL DEFAULT '{}'::jsonb
);

CREATE TABLE app.assignment_resources (
  assignment_id uuid        NOT NULL REFERENCES app.assignments(id) ON DELETE CASCADE,
  resource_id   uuid        NOT NULL REFERENCES app.resources(id) ON DELETE CASCADE,
  PRIMARY KEY (assignment_id, resource_id)
);

-- ---------------------------------------------------------------------------
-- Communication, meetings, and notifications
-- ---------------------------------------------------------------------------

CREATE TABLE app.communication_threads (
  id          uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id   uuid        NOT NULL REFERENCES app.tenants(id) ON DELETE CASCADE,
  subject     text,
  channel     text        NOT NULL DEFAULT 'message',
  created_by  uuid        REFERENCES app.users(id) ON DELETE SET NULL,
  created_at  timestamptz NOT NULL DEFAULT now(),
  updated_at  timestamptz NOT NULL DEFAULT now(),
  metadata    jsonb       NOT NULL DEFAULT '{}'::jsonb
);

CREATE TABLE app.thread_participants (
  thread_id   uuid        NOT NULL REFERENCES app.communication_threads(id) ON DELETE CASCADE,
  user_id     uuid        NOT NULL REFERENCES app.users(id) ON DELETE CASCADE,
  role        app.role_code,
  last_read_at timestamptz,
  settings    jsonb       NOT NULL DEFAULT '{}'::jsonb,
  PRIMARY KEY (thread_id, user_id)
);

CREATE TABLE app.messages (
  id          uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  thread_id   uuid        NOT NULL REFERENCES app.communication_threads(id) ON DELETE CASCADE,
  sender_id   uuid        REFERENCES app.users(id) ON DELETE SET NULL,
  body        text        NOT NULL,
  attachments jsonb       NOT NULL DEFAULT '[]'::jsonb,
  sent_at     timestamptz NOT NULL DEFAULT now(),
  metadata    jsonb       NOT NULL DEFAULT '{}'::jsonb
);

CREATE TABLE app.announcements (
  id            uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id     uuid        NOT NULL REFERENCES app.tenants(id) ON DELETE CASCADE,
  author_id     uuid        REFERENCES app.users(id) ON DELETE SET NULL,
  channel       text        NOT NULL,
  title         text        NOT NULL,
  body          text        NOT NULL,
  visibility    jsonb       NOT NULL DEFAULT '{}'::jsonb,
  published_at  timestamptz NOT NULL DEFAULT now(),
  expires_at    timestamptz,
  metadata      jsonb       NOT NULL DEFAULT '{}'::jsonb
);

CREATE TABLE app.announcement_targets (
  announcement_id uuid        NOT NULL REFERENCES app.announcements(id) ON DELETE CASCADE,
  target_type     text        NOT NULL,
  target_id       uuid,
  PRIMARY KEY (announcement_id, target_type, target_id)
);

CREATE TABLE app.meetings (
  id            uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id     uuid        NOT NULL REFERENCES app.tenants(id) ON DELETE CASCADE,
  organizer_id  uuid        REFERENCES app.users(id) ON DELETE SET NULL,
  title         text        NOT NULL,
  agenda        text,
  meeting_type  text        NOT NULL DEFAULT 'virtual',
  start_at      timestamptz NOT NULL,
  end_at        timestamptz,
  location      text,
  external_link text,
  metadata      jsonb       NOT NULL DEFAULT '{}'::jsonb,
  created_at    timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE app.meeting_attendees (
  meeting_id   uuid        NOT NULL REFERENCES app.meetings(id) ON DELETE CASCADE,
  user_id      uuid        REFERENCES app.users(id) ON DELETE SET NULL,
  role         app.role_code,
  rsvp_status  text        NOT NULL DEFAULT 'pending',
  checked_in_at timestamptz,
  metadata     jsonb       NOT NULL DEFAULT '{}'::jsonb,
  PRIMARY KEY (meeting_id, user_id)
);

CREATE TABLE app.notification_preferences (
  user_id      uuid        PRIMARY KEY REFERENCES app.users(id) ON DELETE CASCADE,
  channels     jsonb       NOT NULL DEFAULT '{}'::jsonb,
  quiet_hours  jsonb       NOT NULL DEFAULT '{}'::jsonb,
  escalations  jsonb       NOT NULL DEFAULT '{}'::jsonb,
  updated_at   timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE app.notifications (
  id           uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id    uuid        REFERENCES app.tenants(id) ON DELETE SET NULL,
  user_id      uuid        REFERENCES app.users(id) ON DELETE SET NULL,
  channel      text        NOT NULL,
  template     text,
  payload      jsonb       NOT NULL DEFAULT '{}'::jsonb,
  status       text        NOT NULL DEFAULT 'queued',
  sent_at      timestamptz,
  read_at      timestamptz,
  metadata     jsonb       NOT NULL DEFAULT '{}'::jsonb
);

-- ---------------------------------------------------------------------------
-- Concierge & AI assistance
-- ---------------------------------------------------------------------------

CREATE TABLE app.ai_sessions (
  id            uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id     uuid        REFERENCES app.tenants(id) ON DELETE SET NULL,
  requester_id  uuid        REFERENCES app.users(id) ON DELETE SET NULL,
  channel       text        NOT NULL DEFAULT 'chat',
  prompt        jsonb       NOT NULL,
  response      jsonb,
  status        text        NOT NULL DEFAULT 'open',
  created_at    timestamptz NOT NULL DEFAULT now(),
  completed_at  timestamptz,
  metadata      jsonb       NOT NULL DEFAULT '{}'::jsonb
);

CREATE TABLE app.ai_actions (
  id           uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id   uuid        NOT NULL REFERENCES app.ai_sessions(id) ON DELETE CASCADE,
  action_type  text        NOT NULL,
  parameters   jsonb       NOT NULL DEFAULT '{}'::jsonb,
  status       text        NOT NULL DEFAULT 'pending',
  created_at   timestamptz NOT NULL DEFAULT now(),
  completed_at timestamptz,
  result       jsonb
);

CREATE TABLE app.ai_summaries (
  id          uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id   uuid        REFERENCES app.tenants(id) ON DELETE SET NULL,
  user_id     uuid        REFERENCES app.users(id) ON DELETE SET NULL,
  session_id  uuid        REFERENCES app.ai_sessions(id) ON DELETE SET NULL,
  summary_type text       NOT NULL,
  content     text        NOT NULL,
  metrics     jsonb       NOT NULL DEFAULT '{}'::jsonb,
  created_at  timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE app.ai_governance_events (
  id           uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id    uuid        REFERENCES app.tenants(id) ON DELETE SET NULL,
  session_id   uuid        REFERENCES app.ai_sessions(id) ON DELETE SET NULL,
  event_type   text        NOT NULL,
  severity     app.priority_level NOT NULL DEFAULT 'medium',
  details      jsonb       NOT NULL DEFAULT '{}'::jsonb,
  recorded_by  uuid        REFERENCES app.users(id) ON DELETE SET NULL,
  recorded_at  timestamptz NOT NULL DEFAULT now()
);

-- ---------------------------------------------------------------------------
-- Admissions & enrollment pipeline
-- ---------------------------------------------------------------------------

CREATE TABLE app.admissions_applicants (
  id            uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id     uuid        NOT NULL REFERENCES app.tenants(id) ON DELETE CASCADE,
  person_id     uuid        REFERENCES app.users(id) ON DELETE SET NULL,
  first_name    text        NOT NULL,
  last_name     text        NOT NULL,
  email         citext,
  phone         text,
  source        text,
  demographics  jsonb       NOT NULL DEFAULT '{}'::jsonb,
  notes         text,
  created_at    timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE app.admissions_applications (
  id             uuid                 PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id      uuid                 NOT NULL REFERENCES app.tenants(id) ON DELETE CASCADE,
  applicant_id   uuid                 NOT NULL REFERENCES app.admissions_applicants(id) ON DELETE CASCADE,
  program_id     uuid                 REFERENCES app.academic_programs(id) ON DELETE SET NULL,
  enrollment_term_id uuid             REFERENCES app.academic_terms(id) ON DELETE SET NULL,
  status         app.application_status NOT NULL DEFAULT 'applied',
  submitted_at   timestamptz,
  decision_at    timestamptz,
  owner_id       uuid                 REFERENCES app.users(id) ON DELETE SET NULL,
  metadata       jsonb                NOT NULL DEFAULT '{}'::jsonb
);

CREATE TABLE app.admissions_documents (
  id             uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  application_id uuid        NOT NULL REFERENCES app.admissions_applications(id) ON DELETE CASCADE,
  document_type  text        NOT NULL,
  url            text,
  storage_id     uuid,
  status         text        NOT NULL DEFAULT 'submitted',
  metadata       jsonb       NOT NULL DEFAULT '{}'::jsonb,
  uploaded_at    timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE app.admissions_tasks (
  id             uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  application_id uuid        NOT NULL REFERENCES app.admissions_applications(id) ON DELETE CASCADE,
  title          text        NOT NULL,
  description    text,
  due_at         timestamptz,
  assignee_id    uuid        REFERENCES app.users(id) ON DELETE SET NULL,
  status         text        NOT NULL DEFAULT 'open',
  priority       app.priority_level NOT NULL DEFAULT 'medium',
  metadata       jsonb       NOT NULL DEFAULT '{}'::jsonb,
  created_at     timestamptz NOT NULL DEFAULT now(),
  completed_at   timestamptz
);

CREATE TABLE app.admissions_reviews (
  id             uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  application_id uuid        NOT NULL REFERENCES app.admissions_applications(id) ON DELETE CASCADE,
  reviewer_id    uuid        REFERENCES app.users(id) ON DELETE SET NULL,
  scores         jsonb       NOT NULL DEFAULT '{}'::jsonb,
  comments       text,
  recommendation text,
  created_at     timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE app.admissions_interviews (
  id             uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  application_id uuid        NOT NULL REFERENCES app.admissions_applications(id) ON DELETE CASCADE,
  interviewer_id uuid        REFERENCES app.users(id) ON DELETE SET NULL,
  scheduled_at   timestamptz NOT NULL,
  location       text,
  notes          text,
  outcome        text,
  created_at     timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE app.admissions_decisions (
  application_id uuid        PRIMARY KEY REFERENCES app.admissions_applications(id) ON DELETE CASCADE,
  decision       text        NOT NULL,
  decided_by     uuid        REFERENCES app.users(id) ON DELETE SET NULL,
  decided_at     timestamptz NOT NULL DEFAULT now(),
  offer_details  jsonb       NOT NULL DEFAULT '{}'::jsonb
);

-- ---------------------------------------------------------------------------
-- Support, incidents, and system operations
-- ---------------------------------------------------------------------------

CREATE TABLE app.support_tickets (
  id             uuid             PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id      uuid             REFERENCES app.tenants(id) ON DELETE SET NULL,
  submitted_by   uuid             REFERENCES app.users(id) ON DELETE SET NULL,
  subject        text             NOT NULL,
  description    text,
  priority       app.priority_level NOT NULL DEFAULT 'medium',
  status         app.support_status NOT NULL DEFAULT 'open',
  channel        text             NOT NULL DEFAULT 'portal',
  assignee_id    uuid             REFERENCES app.users(id) ON DELETE SET NULL,
  metadata       jsonb            NOT NULL DEFAULT '{}'::jsonb,
  created_at     timestamptz      NOT NULL DEFAULT now(),
  updated_at     timestamptz      NOT NULL DEFAULT now()
);

CREATE TABLE app.support_ticket_updates (
  id           uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  ticket_id    uuid        NOT NULL REFERENCES app.support_tickets(id) ON DELETE CASCADE,
  author_id    uuid        REFERENCES app.users(id) ON DELETE SET NULL,
  status       app.support_status,
  note         text,
  files        jsonb       NOT NULL DEFAULT '[]'::jsonb,
  created_at   timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE app.incidents (
  id           uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id    uuid        REFERENCES app.tenants(id) ON DELETE SET NULL,
  title        text        NOT NULL,
  status       text        NOT NULL DEFAULT 'open',
  severity     app.priority_level NOT NULL DEFAULT 'medium',
  detected_at  timestamptz NOT NULL DEFAULT now(),
  resolved_at  timestamptz,
  root_cause   text,
  metadata     jsonb       NOT NULL DEFAULT '{}'::jsonb
);

CREATE TABLE app.incident_updates (
  id           uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  incident_id  uuid        NOT NULL REFERENCES app.incidents(id) ON DELETE CASCADE,
  author_id    uuid        REFERENCES app.users(id) ON DELETE SET NULL,
  status       text,
  note         text,
  created_at   timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE app.alerts (
  id          uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id   uuid        REFERENCES app.tenants(id) ON DELETE SET NULL,
  scope       text        NOT NULL,
  alert_type  text        NOT NULL,
  payload     jsonb       NOT NULL DEFAULT '{}'::jsonb,
  priority    app.priority_level NOT NULL DEFAULT 'medium',
  created_at  timestamptz NOT NULL DEFAULT now(),
  created_by  uuid        REFERENCES app.users(id) ON DELETE SET NULL
);

CREATE TABLE app.alert_recipients (
  id            uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  alert_id      uuid        NOT NULL REFERENCES app.alerts(id) ON DELETE CASCADE,
  target_type   text        NOT NULL,
  target_id     uuid,
  user_id       uuid        REFERENCES app.users(id) ON DELETE SET NULL,
  tenant_id     uuid        REFERENCES app.tenants(id) ON DELETE SET NULL,
  acknowledged  boolean     NOT NULL DEFAULT false,
  acknowledged_at timestamptz
);

-- ---------------------------------------------------------------------------
-- Billing, subscriptions, and revenue
-- ---------------------------------------------------------------------------

CREATE TABLE app.subscription_plans (
  id            uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  provider_slug text        NOT NULL,
  name          text        NOT NULL,
  description   text,
  price_cents   integer     NOT NULL,
  billing_interval text     NOT NULL,
  features      jsonb       NOT NULL DEFAULT '{}'::jsonb,
  metadata      jsonb       NOT NULL DEFAULT '{}'::jsonb,
  created_at    timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE app.tenant_subscriptions (
  id             uuid                   PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id      uuid                   NOT NULL REFERENCES app.tenants(id) ON DELETE CASCADE,
  plan_id        uuid                   REFERENCES app.subscription_plans(id) ON DELETE SET NULL,
  status         app.subscription_status NOT NULL DEFAULT 'trial',
  start_date     date                   NOT NULL,
  end_date       date,
  cancel_at      date,
  billing_email  citext,
  payment_method jsonb                  NOT NULL DEFAULT '{}'::jsonb,
  usage_config   jsonb                  NOT NULL DEFAULT '{}'::jsonb,
  created_at     timestamptz            NOT NULL DEFAULT now()
);

CREATE TABLE app.subscription_usage (
  id             uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  subscription_id uuid       NOT NULL REFERENCES app.tenant_subscriptions(id) ON DELETE CASCADE,
  metric         text        NOT NULL,
  quantity       numeric(12,2) NOT NULL,
  measured_at    timestamptz NOT NULL DEFAULT now(),
  metadata       jsonb       NOT NULL DEFAULT '{}'::jsonb
);

CREATE TABLE app.invoices (
  id             uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id      uuid        NOT NULL REFERENCES app.tenants(id) ON DELETE CASCADE,
  subscription_id uuid       REFERENCES app.tenant_subscriptions(id) ON DELETE SET NULL,
  invoice_number text        NOT NULL,
  status         text        NOT NULL DEFAULT 'draft',
  subtotal_cents integer     NOT NULL,
  total_cents    integer     NOT NULL,
  currency       text        NOT NULL,
  issued_at      timestamptz NOT NULL DEFAULT now(),
  due_at         timestamptz,
  metadata       jsonb       NOT NULL DEFAULT '{}'::jsonb,
  UNIQUE (tenant_id, invoice_number)
);

CREATE TABLE app.invoice_line_items (
  id          uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  invoice_id  uuid        NOT NULL REFERENCES app.invoices(id) ON DELETE CASCADE,
  description text        NOT NULL,
  quantity    numeric(12,2) NOT NULL DEFAULT 1,
  unit_cents  integer     NOT NULL,
  total_cents integer     NOT NULL,
  metadata    jsonb       NOT NULL DEFAULT '{}'::jsonb
);

CREATE TABLE app.payments (
  id            uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  invoice_id    uuid        REFERENCES app.invoices(id) ON DELETE SET NULL,
  tenant_id     uuid        REFERENCES app.tenants(id) ON DELETE SET NULL,
  amount_cents  integer     NOT NULL,
  currency      text        NOT NULL,
  status        text        NOT NULL DEFAULT 'pending',
  processor     text,
  reference     text,
  received_at   timestamptz,
  metadata      jsonb       NOT NULL DEFAULT '{}'::jsonb
);

-- ---------------------------------------------------------------------------
-- Marketing, sales, release, and analytics tooling
-- ---------------------------------------------------------------------------

CREATE TABLE app.marketing_campaigns (
  id            uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id     uuid        REFERENCES app.tenants(id) ON DELETE SET NULL,
  name          text        NOT NULL,
  objective     text,
  status        text        NOT NULL DEFAULT 'draft',
  budget_cents  integer,
  start_date    date,
  end_date      date,
  audiences     jsonb       NOT NULL DEFAULT '[]'::jsonb,
  metrics       jsonb       NOT NULL DEFAULT '{}'::jsonb,
  created_by    uuid        REFERENCES app.users(id) ON DELETE SET NULL,
  created_at    timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE app.marketing_automations (
  id            uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id     uuid        REFERENCES app.tenants(id) ON DELETE SET NULL,
  name          text        NOT NULL,
  trigger       jsonb       NOT NULL DEFAULT '{}'::jsonb,
  steps         jsonb       NOT NULL DEFAULT '[]'::jsonb,
  status        text        NOT NULL DEFAULT 'inactive',
  created_at    timestamptz NOT NULL DEFAULT now(),
  updated_at    timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE app.sales_pipelines (
  id            uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id     uuid        REFERENCES app.tenants(id) ON DELETE SET NULL,
  name          text        NOT NULL,
  metadata      jsonb       NOT NULL DEFAULT '{}'::jsonb,
  created_at    timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE app.sales_opportunities (
  id            uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  pipeline_id   uuid        NOT NULL REFERENCES app.sales_pipelines(id) ON DELETE CASCADE,
  tenant_id     uuid        REFERENCES app.tenants(id) ON DELETE SET NULL,
  name          text        NOT NULL,
  stage         text        NOT NULL,
  amount_cents  integer,
  close_date    date,
  owner_id      uuid        REFERENCES app.users(id) ON DELETE SET NULL,
  metadata      jsonb       NOT NULL DEFAULT '{}'::jsonb,
  created_at    timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE app.sales_activities (
  id              uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  opportunity_id  uuid        NOT NULL REFERENCES app.sales_opportunities(id) ON DELETE CASCADE,
  activity_type   text        NOT NULL,
  performed_at    timestamptz NOT NULL DEFAULT now(),
  performer_id    uuid        REFERENCES app.users(id) ON DELETE SET NULL,
  notes           text,
  metadata        jsonb       NOT NULL DEFAULT '{}'::jsonb
);

CREATE TABLE app.release_channels (
  id          uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  name        text        NOT NULL,
  description text,
  metadata    jsonb       NOT NULL DEFAULT '{}'::jsonb,
  created_at  timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE app.release_notes (
  id            uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  channel_id    uuid        REFERENCES app.release_channels(id) ON DELETE SET NULL,
  version       text        NOT NULL,
  summary       text        NOT NULL,
  details       jsonb       NOT NULL DEFAULT '{}'::jsonb,
  published_at  timestamptz NOT NULL DEFAULT now(),
  created_by    uuid        REFERENCES app.users(id) ON DELETE SET NULL
);

CREATE TABLE app.data_sources (
  id          uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id   uuid        REFERENCES app.tenants(id) ON DELETE SET NULL,
  name        text        NOT NULL,
  source_type text        NOT NULL,
  config      jsonb       NOT NULL DEFAULT '{}'::jsonb,
  created_at  timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE app.data_dashboards (
  id          uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id   uuid        REFERENCES app.tenants(id) ON DELETE SET NULL,
  name        text        NOT NULL,
  description text,
  layout      jsonb       NOT NULL DEFAULT '{}'::jsonb,
  created_by  uuid        REFERENCES app.users(id) ON DELETE SET NULL,
  created_at  timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE app.data_reports (
  id          uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id   uuid        REFERENCES app.tenants(id) ON DELETE SET NULL,
  title       text        NOT NULL,
  query       jsonb       NOT NULL DEFAULT '{}'::jsonb,
  schedule    jsonb       NOT NULL DEFAULT '{}'::jsonb,
  last_run_at timestamptz,
  created_by  uuid        REFERENCES app.users(id) ON DELETE SET NULL
);

-- ---------------------------------------------------------------------------
-- Directory, community, and events
-- ---------------------------------------------------------------------------

CREATE TABLE app.community_groups (
  id          uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id   uuid        NOT NULL REFERENCES app.tenants(id) ON DELETE CASCADE,
  name        text        NOT NULL,
  group_type  text,
  description text,
  visibility  text        NOT NULL DEFAULT 'private',
  metadata    jsonb       NOT NULL DEFAULT '{}'::jsonb,
  created_by  uuid        REFERENCES app.users(id) ON DELETE SET NULL,
  created_at  timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE app.community_members (
  group_id    uuid        NOT NULL REFERENCES app.community_groups(id) ON DELETE CASCADE,
  user_id     uuid        NOT NULL REFERENCES app.users(id) ON DELETE CASCADE,
  role        text,
  joined_at   timestamptz NOT NULL DEFAULT now(),
  metadata    jsonb       NOT NULL DEFAULT '{}'::jsonb,
  PRIMARY KEY (group_id, user_id)
);

CREATE TABLE app.events (
  id           uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id    uuid        NOT NULL REFERENCES app.tenants(id) ON DELETE CASCADE,
  title        text        NOT NULL,
  description  text,
  event_type   text        NOT NULL,
  start_at     timestamptz NOT NULL,
  end_at       timestamptz,
  location     text,
  organizer_id uuid        REFERENCES app.users(id) ON DELETE SET NULL,
  capacity     integer,
  metadata     jsonb       NOT NULL DEFAULT '{}'::jsonb,
  created_at   timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE app.event_registrations (
  id           uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  event_id     uuid        NOT NULL REFERENCES app.events(id) ON DELETE CASCADE,
  user_id      uuid        REFERENCES app.users(id) ON DELETE SET NULL,
  status       text        NOT NULL DEFAULT 'registered',
  tickets      jsonb       NOT NULL DEFAULT '{}'::jsonb,
  checked_in_at timestamptz,
  metadata     jsonb       NOT NULL DEFAULT '{}'::jsonb,
  created_at   timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE app.club_directory (
  id          uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id   uuid        NOT NULL REFERENCES app.tenants(id) ON DELETE CASCADE,
  name        text        NOT NULL,
  category    text,
  description text,
  advisor_id  uuid        REFERENCES app.users(id) ON DELETE SET NULL,
  metadata    jsonb       NOT NULL DEFAULT '{}'::jsonb,
  created_at  timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE app.club_memberships (
  club_id     uuid        NOT NULL REFERENCES app.club_directory(id) ON DELETE CASCADE,
  user_id     uuid        NOT NULL REFERENCES app.users(id) ON DELETE CASCADE,
  role        text,
  joined_at   timestamptz NOT NULL DEFAULT now(),
  status      text        NOT NULL DEFAULT 'active',
  PRIMARY KEY (club_id, user_id)
);

CREATE TABLE app.club_events (
  id          uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  club_id     uuid        NOT NULL REFERENCES app.club_directory(id) ON DELETE CASCADE,
  event_id    uuid        REFERENCES app.events(id) ON DELETE SET NULL,
  metadata    jsonb       NOT NULL DEFAULT '{}'::jsonb
);

-- ---------------------------------------------------------------------------
-- Marketplace, commerce, and monetization overlays
-- ---------------------------------------------------------------------------

CREATE TABLE app.market_categories (
  id          uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id   uuid        NOT NULL REFERENCES app.tenants(id) ON DELETE CASCADE,
  name        text        NOT NULL,
  parent_id   uuid        REFERENCES app.market_categories(id) ON DELETE CASCADE,
  metadata    jsonb       NOT NULL DEFAULT '{}'::jsonb,
  created_at  timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE app.seller_profiles (
  id           uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id    uuid        NOT NULL REFERENCES app.tenants(id) ON DELETE CASCADE,
  user_id      uuid        REFERENCES app.users(id) ON DELETE SET NULL,
  organization text,
  verification_status text NOT NULL DEFAULT 'pending',
  ratings      jsonb       NOT NULL DEFAULT '{}'::jsonb,
  metadata     jsonb       NOT NULL DEFAULT '{}'::jsonb,
  created_at   timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE app.market_products (
  id           uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id    uuid        NOT NULL REFERENCES app.tenants(id) ON DELETE CASCADE,
  seller_id    uuid        REFERENCES app.seller_profiles(id) ON DELETE SET NULL,
  category_id  uuid        REFERENCES app.market_categories(id) ON DELETE SET NULL,
  name         text        NOT NULL,
  description  text,
  price_cents  integer     NOT NULL,
  currency     text        NOT NULL,
  status       text        NOT NULL DEFAULT 'draft',
  stock        integer,
  metadata     jsonb       NOT NULL DEFAULT '{}'::jsonb,
  created_at   timestamptz NOT NULL DEFAULT now(),
  updated_at   timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE app.market_product_assets (
  id          uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id  uuid        NOT NULL REFERENCES app.market_products(id) ON DELETE CASCADE,
  asset_type  text        NOT NULL,
  url         text,
  position    integer     NOT NULL DEFAULT 0,
  metadata    jsonb       NOT NULL DEFAULT '{}'::jsonb
);

CREATE TABLE app.carts (
  id          uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id   uuid        REFERENCES app.tenants(id) ON DELETE SET NULL,
  user_id     uuid        REFERENCES app.users(id) ON DELETE SET NULL,
  status      text        NOT NULL DEFAULT 'open',
  created_at  timestamptz NOT NULL DEFAULT now(),
  updated_at  timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE app.cart_items (
  id          uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  cart_id     uuid        NOT NULL REFERENCES app.carts(id) ON DELETE CASCADE,
  product_id  uuid        NOT NULL REFERENCES app.market_products(id) ON DELETE CASCADE,
  quantity    integer     NOT NULL DEFAULT 1,
  price_cents integer     NOT NULL,
  metadata    jsonb       NOT NULL DEFAULT '{}'::jsonb
);

CREATE TABLE app.market_orders (
  id          uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id   uuid        NOT NULL REFERENCES app.tenants(id) ON DELETE CASCADE,
  user_id     uuid        REFERENCES app.users(id) ON DELETE SET NULL,
  seller_id   uuid        REFERENCES app.seller_profiles(id) ON DELETE SET NULL,
  status      text        NOT NULL DEFAULT 'created',
  total_cents integer     NOT NULL,
  currency    text        NOT NULL,
  shipping    jsonb       NOT NULL DEFAULT '{}'::jsonb,
  placed_at   timestamptz NOT NULL DEFAULT now(),
  fulfilled_at timestamptz,
  metadata    jsonb       NOT NULL DEFAULT '{}'::jsonb
);

CREATE TABLE app.market_order_items (
  id          uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id    uuid        NOT NULL REFERENCES app.market_orders(id) ON DELETE CASCADE,
  product_id  uuid        NOT NULL REFERENCES app.market_products(id) ON DELETE SET NULL,
  quantity    integer     NOT NULL DEFAULT 1,
  price_cents integer     NOT NULL,
  total_cents integer     NOT NULL,
  metadata    jsonb       NOT NULL DEFAULT '{}'::jsonb
);

CREATE TABLE app.promo_codes (
  id          uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id   uuid        NOT NULL REFERENCES app.tenants(id) ON DELETE CASCADE,
  code        text        NOT NULL,
  discount    jsonb       NOT NULL DEFAULT '{}'::jsonb,
  starts_at   timestamptz,
  ends_at     timestamptz,
  usage_limit integer,
  metadata    jsonb       NOT NULL DEFAULT '{}'::jsonb,
  UNIQUE (tenant_id, code)
);

CREATE TABLE app.promo_redemptions (
  id          uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  promo_id    uuid        NOT NULL REFERENCES app.promo_codes(id) ON DELETE CASCADE,
  order_id    uuid        REFERENCES app.market_orders(id) ON DELETE SET NULL,
  user_id     uuid        REFERENCES app.users(id) ON DELETE SET NULL,
  redeemed_at timestamptz NOT NULL DEFAULT now(),
  metadata    jsonb       NOT NULL DEFAULT '{}'::jsonb
);

-- ---------------------------------------------------------------------------
-- Services, lifestyle, and bookings overlays
-- ---------------------------------------------------------------------------

CREATE TABLE app.service_categories (
  id          uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id   uuid        NOT NULL REFERENCES app.tenants(id) ON DELETE CASCADE,
  name        text        NOT NULL,
  parent_id   uuid        REFERENCES app.service_categories(id) ON DELETE CASCADE,
  metadata    jsonb       NOT NULL DEFAULT '{}'::jsonb,
  created_at  timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE app.service_providers (
  id          uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id   uuid        NOT NULL REFERENCES app.tenants(id) ON DELETE CASCADE,
  user_id     uuid        REFERENCES app.users(id) ON DELETE SET NULL,
  name        text        NOT NULL,
  contact     jsonb       NOT NULL DEFAULT '{}'::jsonb,
  verification_status text NOT NULL DEFAULT 'pending',
  metadata    jsonb       NOT NULL DEFAULT '{}'::jsonb,
  created_at  timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE app.service_offerings (
  id             uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id      uuid        NOT NULL REFERENCES app.tenants(id) ON DELETE CASCADE,
  provider_id    uuid        REFERENCES app.service_providers(id) ON DELETE SET NULL,
  category_id    uuid        REFERENCES app.service_categories(id) ON DELETE SET NULL,
  name           text        NOT NULL,
  description    text,
  price_cents    integer,
  currency       text,
  duration_minutes integer,
  availability   jsonb       NOT NULL DEFAULT '{}'::jsonb,
  metadata       jsonb       NOT NULL DEFAULT '{}'::jsonb,
  created_at     timestamptz NOT NULL DEFAULT now(),
  updated_at     timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE app.service_bookings (
  id             uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id      uuid        NOT NULL REFERENCES app.tenants(id) ON DELETE CASCADE,
  offering_id    uuid        NOT NULL REFERENCES app.service_offerings(id) ON DELETE CASCADE,
  user_id        uuid        REFERENCES app.users(id) ON DELETE SET NULL,
  scheduled_start timestamptz NOT NULL,
  scheduled_end  timestamptz,
  status         text        NOT NULL DEFAULT 'pending',
  instructions   text,
  metadata       jsonb       NOT NULL DEFAULT '{}'::jsonb,
  created_at     timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE app.service_reviews (
  id           uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  booking_id   uuid        NOT NULL REFERENCES app.service_bookings(id) ON DELETE CASCADE,
  user_id      uuid        REFERENCES app.users(id) ON DELETE SET NULL,
  rating       integer     NOT NULL CHECK (rating BETWEEN 1 AND 5),
  comments     text,
  created_at   timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE app.lifestyle_packages (
  id          uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id   uuid        NOT NULL REFERENCES app.tenants(id) ON DELETE CASCADE,
  name        text        NOT NULL,
  category    text        NOT NULL,
  description text,
  price_cents integer,
  currency    text,
  itinerary   jsonb       NOT NULL DEFAULT '[]'::jsonb,
  metadata    jsonb       NOT NULL DEFAULT '{}'::jsonb,
  created_at  timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE app.lifestyle_bookings (
  id            uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  package_id    uuid        REFERENCES app.lifestyle_packages(id) ON DELETE SET NULL,
  tenant_id     uuid        REFERENCES app.tenants(id) ON DELETE SET NULL,
  user_id       uuid        REFERENCES app.users(id) ON DELETE SET NULL,
  status        text        NOT NULL DEFAULT 'reserved',
  participants  jsonb       NOT NULL DEFAULT '[]'::jsonb,
  travel_details jsonb      NOT NULL DEFAULT '{}'::jsonb,
  booked_at     timestamptz NOT NULL DEFAULT now(),
  metadata      jsonb       NOT NULL DEFAULT '{}'::jsonb
);

-- ---------------------------------------------------------------------------
-- Gamification, rewards, and motivation
-- ---------------------------------------------------------------------------

CREATE TABLE app.gamification_quests (
  id          uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id   uuid        NOT NULL REFERENCES app.tenants(id) ON DELETE CASCADE,
  title       text        NOT NULL,
  description text,
  criteria    jsonb       NOT NULL DEFAULT '{}'::jsonb,
  rewards     jsonb       NOT NULL DEFAULT '{}'::jsonb,
  status      text        NOT NULL DEFAULT 'draft',
  created_by  uuid        REFERENCES app.users(id) ON DELETE SET NULL,
  created_at  timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE app.gamification_rewards (
  id          uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id   uuid        NOT NULL REFERENCES app.tenants(id) ON DELETE CASCADE,
  name        text        NOT NULL,
  reward_type text        NOT NULL,
  value       numeric(10,2),
  metadata    jsonb       NOT NULL DEFAULT '{}'::jsonb,
  created_at  timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE app.gamification_progress (
  id          uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  quest_id    uuid        NOT NULL REFERENCES app.gamification_quests(id) ON DELETE CASCADE,
  user_id     uuid        NOT NULL REFERENCES app.users(id) ON DELETE CASCADE,
  progress    numeric(6,2) NOT NULL DEFAULT 0,
  status      text        NOT NULL DEFAULT 'in_progress',
  metadata    jsonb       NOT NULL DEFAULT '{}'::jsonb,
  updated_at  timestamptz NOT NULL DEFAULT now(),
  UNIQUE (quest_id, user_id)
);

CREATE TABLE app.gamification_badges (
  id          uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id   uuid        NOT NULL REFERENCES app.tenants(id) ON DELETE CASCADE,
  name        text        NOT NULL,
  description text,
  criteria    jsonb       NOT NULL DEFAULT '{}'::jsonb,
  icon_url    text,
  created_at  timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE app.gamification_badge_awards (
  id          uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  badge_id    uuid        NOT NULL REFERENCES app.gamification_badges(id) ON DELETE CASCADE,
  user_id     uuid        NOT NULL REFERENCES app.users(id) ON DELETE CASCADE,
  awarded_at  timestamptz NOT NULL DEFAULT now(),
  metadata    jsonb       NOT NULL DEFAULT '{}'::jsonb,
  UNIQUE (badge_id, user_id)
);

CREATE TABLE app.leaderboards (
  id          uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id   uuid        NOT NULL REFERENCES app.tenants(id) ON DELETE CASCADE,
  scope       text        NOT NULL,
  metric      text        NOT NULL,
  configuration jsonb     NOT NULL DEFAULT '{}'::jsonb,
  created_at  timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE app.leaderboard_entries (
  leaderboard_id uuid        NOT NULL REFERENCES app.leaderboards(id) ON DELETE CASCADE,
  user_id        uuid        NOT NULL REFERENCES app.users(id) ON DELETE CASCADE,
  score          numeric(12,2) NOT NULL,
  rank           integer,
  metadata       jsonb       NOT NULL DEFAULT '{}'::jsonb,
  PRIMARY KEY (leaderboard_id, user_id)
);

-- ---------------------------------------------------------------------------
-- Media, studio, and content delivery
-- ---------------------------------------------------------------------------

CREATE TABLE app.media_collections (
  id          uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id   uuid        NOT NULL REFERENCES app.tenants(id) ON DELETE CASCADE,
  name        text        NOT NULL,
  collection_type text    NOT NULL,
  description text,
  metadata    jsonb       NOT NULL DEFAULT '{}'::jsonb,
  created_at  timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE app.media_assets (
  id          uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  collection_id uuid      REFERENCES app.media_collections(id) ON DELETE SET NULL,
  tenant_id    uuid       REFERENCES app.tenants(id) ON DELETE SET NULL,
  title        text        NOT NULL,
  asset_type   text        NOT NULL,
  url          text,
  duration_sec integer,
  rating       jsonb       NOT NULL DEFAULT '{}'::jsonb,
  metadata     jsonb       NOT NULL DEFAULT '{}'::jsonb,
  created_at   timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE app.media_collection_items (
  id            uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  collection_id uuid        NOT NULL REFERENCES app.media_collections(id) ON DELETE CASCADE,
  asset_id      uuid        NOT NULL REFERENCES app.media_assets(id) ON DELETE CASCADE,
  position      integer     NOT NULL DEFAULT 0,
  metadata      jsonb       NOT NULL DEFAULT '{}'::jsonb,
  UNIQUE (collection_id, asset_id)
);

CREATE TABLE app.media_progress (
  id            uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  asset_id      uuid        NOT NULL REFERENCES app.media_assets(id) ON DELETE CASCADE,
  user_id       uuid        NOT NULL REFERENCES app.users(id) ON DELETE CASCADE,
  progress_pct  numeric(5,2) NOT NULL DEFAULT 0,
  last_watched_at timestamptz,
  metadata      jsonb       NOT NULL DEFAULT '{}'::jsonb,
  UNIQUE (asset_id, user_id)
);

CREATE TABLE app.studio_projects (
  id           uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id    uuid        NOT NULL REFERENCES app.tenants(id) ON DELETE CASCADE,
  owner_id     uuid        REFERENCES app.users(id) ON DELETE SET NULL,
  project_type text        NOT NULL,
  title        text        NOT NULL,
  description  text,
  settings     jsonb       NOT NULL DEFAULT '{}'::jsonb,
  metadata     jsonb       NOT NULL DEFAULT '{}'::jsonb,
  created_at   timestamptz NOT NULL DEFAULT now(),
  updated_at   timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE app.studio_assets (
  id           uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id   uuid        NOT NULL REFERENCES app.studio_projects(id) ON DELETE CASCADE,
  asset_type   text        NOT NULL,
  url          text,
  data         jsonb       NOT NULL DEFAULT '{}'::jsonb,
  created_at   timestamptz NOT NULL DEFAULT now()
);

-- ---------------------------------------------------------------------------
-- Knowledge, courses, exams, and certificates
-- ---------------------------------------------------------------------------

CREATE TABLE app.lms_courses (
  id           uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id    uuid        NOT NULL REFERENCES app.tenants(id) ON DELETE CASCADE,
  owner_id     uuid        REFERENCES app.users(id) ON DELETE SET NULL,
  title        text        NOT NULL,
  description  text,
  difficulty   text,
  metadata     jsonb       NOT NULL DEFAULT '{}'::jsonb,
  published_at timestamptz,
  created_at   timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE app.lms_modules (
  id          uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  course_id   uuid        NOT NULL REFERENCES app.lms_courses(id) ON DELETE CASCADE,
  title       text        NOT NULL,
  position    integer     NOT NULL DEFAULT 0,
  metadata    jsonb       NOT NULL DEFAULT '{}'::jsonb
);

CREATE TABLE app.lms_lessons (
  id          uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  module_id   uuid        NOT NULL REFERENCES app.lms_modules(id) ON DELETE CASCADE,
  title       text        NOT NULL,
  content     jsonb       NOT NULL DEFAULT '{}'::jsonb,
  resources   jsonb       NOT NULL DEFAULT '[]'::jsonb,
  metadata    jsonb       NOT NULL DEFAULT '{}'::jsonb,
  position    integer     NOT NULL DEFAULT 0
);

CREATE TABLE app.lms_enrollments (
  id          uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  course_id   uuid        NOT NULL REFERENCES app.lms_courses(id) ON DELETE CASCADE,
  user_id     uuid        NOT NULL REFERENCES app.users(id) ON DELETE CASCADE,
  status      text        NOT NULL DEFAULT 'active',
  progress    numeric(5,2) NOT NULL DEFAULT 0,
  enrolled_at timestamptz NOT NULL DEFAULT now(),
  completed_at timestamptz,
  metadata    jsonb       NOT NULL DEFAULT '{}'::jsonb,
  UNIQUE (course_id, user_id)
);

CREATE TABLE app.lms_exams (
  id          uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  course_id   uuid        NOT NULL REFERENCES app.lms_courses(id) ON DELETE CASCADE,
  title       text        NOT NULL,
  settings    jsonb       NOT NULL DEFAULT '{}'::jsonb,
  metadata    jsonb       NOT NULL DEFAULT '{}'::jsonb,
  created_at  timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE app.lms_exam_attempts (
  id           uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  exam_id      uuid        NOT NULL REFERENCES app.lms_exams(id) ON DELETE CASCADE,
  user_id      uuid        NOT NULL REFERENCES app.users(id) ON DELETE CASCADE,
  score        numeric(6,2),
  max_score    numeric(6,2),
  started_at   timestamptz NOT NULL DEFAULT now(),
  completed_at timestamptz,
  responses    jsonb       NOT NULL DEFAULT '{}'::jsonb,
  metadata     jsonb       NOT NULL DEFAULT '{}'::jsonb
);

CREATE TABLE app.lms_certificates (
  id           uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  course_id    uuid        NOT NULL REFERENCES app.lms_courses(id) ON DELETE CASCADE,
  user_id      uuid        NOT NULL REFERENCES app.users(id) ON DELETE CASCADE,
  issued_at    timestamptz NOT NULL DEFAULT now(),
  expires_at   timestamptz,
  certificate_data jsonb   NOT NULL DEFAULT '{}'::jsonb,
  verification_code text   NOT NULL,
  UNIQUE (course_id, user_id)
);

-- ---------------------------------------------------------------------------
-- Sports, athletics, and performance
-- ---------------------------------------------------------------------------

CREATE TABLE app.sports_programs (
  id          uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id   uuid        NOT NULL REFERENCES app.tenants(id) ON DELETE CASCADE,
  name        text        NOT NULL,
  sport       text        NOT NULL,
  season      text,
  metadata    jsonb       NOT NULL DEFAULT '{}'::jsonb,
  created_at  timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE app.sports_teams (
  id             uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  program_id     uuid        NOT NULL REFERENCES app.sports_programs(id) ON DELETE CASCADE,
  coach_id       uuid        REFERENCES app.users(id) ON DELETE SET NULL,
  name           text        NOT NULL,
  level          text,
  roster_limit   integer,
  metadata       jsonb       NOT NULL DEFAULT '{}'::jsonb,
  created_at     timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE app.sports_team_members (
  team_id     uuid        NOT NULL REFERENCES app.sports_teams(id) ON DELETE CASCADE,
  user_id     uuid        NOT NULL REFERENCES app.users(id) ON DELETE CASCADE,
  position    text,
  jersey      text,
  status      text        NOT NULL DEFAULT 'active',
  joined_at   timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (team_id, user_id)
);

CREATE TABLE app.sports_events (
  id             uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  program_id     uuid        REFERENCES app.sports_programs(id) ON DELETE SET NULL,
  home_team_id   uuid        REFERENCES app.sports_teams(id) ON DELETE SET NULL,
  away_team_id   uuid        REFERENCES app.sports_teams(id) ON DELETE SET NULL,
  event_type     text        NOT NULL,
  start_at       timestamptz NOT NULL,
  location       text,
  metadata       jsonb       NOT NULL DEFAULT '{}'::jsonb
);

CREATE TABLE app.sports_event_results (
  id           uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  event_id     uuid        NOT NULL REFERENCES app.sports_events(id) ON DELETE CASCADE,
  team_id      uuid        REFERENCES app.sports_teams(id) ON DELETE SET NULL,
  score        integer,
  stats        jsonb       NOT NULL DEFAULT '{}'::jsonb,
  recorded_at  timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE app.training_plans (
  id           uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  team_id      uuid        NOT NULL REFERENCES app.sports_teams(id) ON DELETE CASCADE,
  title        text        NOT NULL,
  schedule     jsonb       NOT NULL DEFAULT '{}'::jsonb,
  metrics      jsonb       NOT NULL DEFAULT '{}'::jsonb,
  created_at   timestamptz NOT NULL DEFAULT now()
);

-- ---------------------------------------------------------------------------
-- Religion, wellbeing, and cultural resources
-- ---------------------------------------------------------------------------

CREATE TABLE app.religion_resources (
  id          uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id   uuid        NOT NULL REFERENCES app.tenants(id) ON DELETE CASCADE,
  resource_type text      NOT NULL,
  title       text        NOT NULL,
  content     jsonb       NOT NULL DEFAULT '{}'::jsonb,
  metadata    jsonb       NOT NULL DEFAULT '{}'::jsonb,
  created_at  timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE app.religion_sessions (
  id          uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id   uuid        NOT NULL REFERENCES app.tenants(id) ON DELETE CASCADE,
  session_type text       NOT NULL,
  scheduled_at timestamptz NOT NULL,
  location    text,
  facilitator_id uuid     REFERENCES app.users(id) ON DELETE SET NULL,
  metadata    jsonb       NOT NULL DEFAULT '{}'::jsonb
);

CREATE TABLE app.prayer_times (
  id          uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id   uuid        NOT NULL REFERENCES app.tenants(id) ON DELETE CASCADE,
  date        date        NOT NULL,
  timings     jsonb       NOT NULL DEFAULT '{}'::jsonb,
  metadata    jsonb       NOT NULL DEFAULT '{}'::jsonb,
  UNIQUE (tenant_id, date)
);

CREATE TABLE app.fasting_logs (
  id          uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id   uuid        NOT NULL REFERENCES app.tenants(id) ON DELETE CASCADE,
  user_id     uuid        NOT NULL REFERENCES app.users(id) ON DELETE CASCADE,
  date        date        NOT NULL,
  status      text        NOT NULL DEFAULT 'completed',
  notes       text,
  metadata    jsonb       NOT NULL DEFAULT '{}'::jsonb,
  UNIQUE (tenant_id, user_id, date)
);

COMMIT;
