# Hasura Schema Overview

This document explains the structure introduced in `db/migrations/0001_initial_schema.sql`. The migration establishes a multi-tenant Postgres schema (`app`) that supports every role and overlay application described in the product documentation.

## 1. Core multi-tenant foundation
- **Enumerated types:** `app.role_code`, `app.tenant_type`, `app.assignment_status`, `app.submission_status`, `app.attendance_status`, `app.application_status`, `app.priority_level`, `app.support_status`, `app.mood_level`, `app.module_code`, etc.
- **Tenancy:** `app.tenants`, `app.tenant_modules`, `app.tenant_domains`, `app.tenant_branding`, `app.school_profiles`, `app.campuses`, `app.academic_terms`, `app.departments`, `app.academic_programs`.
- **Accounts & roles:** `app.users` (1:1 with `auth.users`), `app.user_profiles`, `app.tenant_memberships`, `app.user_roles`, `app.user_preferences`, `app.user_invitations`, `app.roles`, `app.audit_logs`.

## 2. People & identities
- **Teachers:** `app.teacher_profiles`, `app.teacher_goals`, `app.teacher_evaluations`.
- **Students:** `app.student_profiles`, `app.student_guardians`, `app.student_support_plans`, `app.student_wellness_logs`, `app.student_risk_indicators`, `app.student_alerts`.
- **Parents & family:** `app.parent_profiles` with links through `app.student_guardians`.
- **Staff, partners, alumni:** `app.staff_profiles`, `app.partner_profiles`, `app.alumni_profiles`.

## 3. Academic delivery (teacher dashboard)
- **Structure:** `app.courses`, `app.sections`, `app.section_meetings`, `app.section_roster`, `app.section_groups`, `app.section_group_members`.
- **Learning assets:** `app.rubrics`, `app.assignment_templates`, `app.assignments`, `app.assignment_submissions`, `app.submission_feedback`, `app.gradebook_categories`, `app.grade_scales`, `app.gradebook_entries`, `app.gradebook_snapshots`, `app.assignment_resources`.
- **Curriculum & planning:** `app.curriculum_standards`, `app.lessons`, `app.lesson_standards`, `app.resource_folders`, `app.resources`, `app.resource_access_logs`.
- **Attendance & wellbeing:** `app.attendance_sessions`, `app.attendance_records`, `app.attendance_reports`, `app.student_wellness_logs`, `app.student_risk_indicators`, `app.student_alerts`.

## 4. Communication suite
- **Messaging & collaboration:** `app.communication_threads`, `app.thread_participants`, `app.messages`.
- **Announcements & meetings:** `app.announcements`, `app.announcement_targets`, `app.meetings`, `app.meeting_attendees`.
- **Notifications:** `app.notification_preferences`, `app.notifications`.

## 5. Concierge & AI
- **Assistant telemetry:** `app.ai_sessions`, `app.ai_actions`, `app.ai_summaries`, `app.ai_governance_events`.

## 6. Admissions pipeline
- **Applicants:** `app.admissions_applicants`, `app.admissions_applications`.
- **Workflow:** `app.admissions_documents`, `app.admissions_tasks`, `app.admissions_reviews`, `app.admissions_interviews`, `app.admissions_decisions`.

## 7. Provider operations
- **Support & incidents:** `app.support_tickets`, `app.support_ticket_updates`, `app.incidents`, `app.incident_updates`, `app.alerts`, `app.alert_recipients`.
- **Billing & revenue:** `app.subscription_plans`, `app.tenant_subscriptions`, `app.subscription_usage`, `app.invoices`, `app.invoice_line_items`, `app.payments`.
- **Marketing & tooling:** `app.marketing_campaigns`, `app.marketing_automations`, `app.sales_pipelines`, `app.sales_opportunities`, `app.sales_activities`, `app.release_channels`, `app.release_notes`, `app.data_sources`, `app.data_dashboards`, `app.data_reports`.

## 8. Directories, community & events
- **Groups & events:** `app.community_groups`, `app.community_members`, `app.events`, `app.event_registrations`.
- **Clubs:** `app.club_directory`, `app.club_memberships`, `app.club_events`.

## 9. Overlay applications
- **Marketplace:** `app.market_categories`, `app.seller_profiles`, `app.market_products`, `app.market_product_assets`, `app.carts`, `app.cart_items`, `app.market_orders`, `app.market_order_items`, `app.promo_codes`, `app.promo_redemptions`.
- **Services & lifestyle:** `app.service_categories`, `app.service_providers`, `app.service_offerings`, `app.service_bookings`, `app.service_reviews`, `app.lifestyle_packages`, `app.lifestyle_bookings`.
- **Gamification:** `app.gamification_quests`, `app.gamification_rewards`, `app.gamification_progress`, `app.gamification_badges`, `app.gamification_badge_awards`, `app.leaderboards`, `app.leaderboard_entries`.
- **Media & studio:** `app.media_collections`, `app.media_assets`, `app.media_collection_items`, `app.media_progress`, `app.studio_projects`, `app.studio_assets`.
- **Knowledge LMS:** `app.lms_courses`, `app.lms_modules`, `app.lms_lessons`, `app.lms_enrollments`, `app.lms_exams`, `app.lms_exam_attempts`, `app.lms_certificates`.
- **Sports:** `app.sports_programs`, `app.sports_teams`, `app.sports_team_members`, `app.sports_events`, `app.sports_event_results`, `app.training_plans`.
- **Religion & culture:** `app.religion_resources`, `app.religion_sessions`, `app.prayer_times`, `app.fasting_logs`.

## 10. Applying the migration & seed data
1. Ensure you have a Postgres connection string for your Nhost/Hasura project (`HASURA_GRAPHQL_DATABASE_URL`).
2. Run the migration with `psql` (or through Hasura console):
   ```bash
   psql "$HASURA_GRAPHQL_DATABASE_URL" -f db/migrations/0001_initial_schema.sql
   ```
3. Seed the baseline tenant, modules, and subscription plans:
   ```bash
   psql "$HASURA_GRAPHQL_DATABASE_URL" -f db/seeds/0001_base_seed.sql
   ```

## 11. Tracking tables & permissions via script
The repository ships with `scripts/hasura/bootstrap.mjs` which automates tracking every table in the `app` schema and applies baseline permissions.

1. Export the Hasura endpoint and admin secret (requires metadata admin access):
   ```bash
   setx HASURA_ENDPOINT "https://<your-hasura-host>"
   setx HASURA_ADMIN_SECRET "<admin-secret>"
   ```
   > Restart the terminal after setting the variables on Windows so the script can read them.
2. Execute the bootstrap script from the repo root:
   ```bash
   pnpm exec node ./scripts/hasura/bootstrap.mjs
   ```
   The script will:
   - Parse `db/migrations/0001_initial_schema.sql` to discover all `app.*` tables.
   - Track each table through the Hasura metadata API.
   - Grant full CRUD to `provider_owner` and `provider_staff`.
   - Grant tenant-scoped CRUD (by `tenant_id`) to school-facing roles when that column exists.
   - Write execution reports under `.tmp/hasura` for audit/debugging.
3. After the script runs, open the Hasura console and `Reload metadata` to ensure everything is in sync.

## 12. Next steps
- Add relationship metadata and computed fields as frontend APIs come together.
- Fine-tune permissions per table/role (the bootstrap script intentionally sets generous defaults).
- Seed additional operational data (templates, programs, etc.) as modules are implemented.
- Create derived views/materialized views for analytics dashboards.
- Generate GraphQL queries, actions, and event triggers aligned with the API surface required by the Next.js frontend.
