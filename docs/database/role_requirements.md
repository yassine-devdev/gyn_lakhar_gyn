# Role Data Requirements Summary

This document distills the core data domains each primary role needs, based on the product documentation. It will serve as the foundation for the Hasura Postgres schema design.

## Provider / Owner
- **Tenancy Management**: tenants, onboarding tasks, required documents, module configuration, branding/themes, custom domains, feature flags.
- **User Administration**: cross-tenant directories for admins, teachers, students, parents; invitations; status and access audits.
- **Billing & Revenue**: subscription plans, tenant subscriptions, usage-based charges, invoices, payment records.
- **Support & Operations**: support tickets, knowledge base analytics, incident management, alerting, audit logs.
- **Platform Analytics**: usage metrics (DAU/WAU/MAU, growth, engagement), predictive forecasts, churn/retention, parent engagement, cohort analysis.
- **Internal Business Tools**: marketing campaigns, automation workflows, sales pipeline, financial reports, release management, data studio assets, QA tasks.
- **Communication Hub**: enterprise email, template libraries, scheduling rules, video/social integrations.
- **AI Concierge**: chat sessions, action requests, summaries, model governance controls, usage metrics.
- **Directories**: canonical registry for schools, staff, students, parents, partners, alumni, community groups, events.
- **System Configuration**: platform branding, localization, accessibility settings, security policies, SSO/MFA, integrations, API keys, backups, multi-tenancy policies, bulk operations, legal documents.
- **Overlay Applications**: creative studio, media streaming, gamification, leisure activities, marketplace, lifestyle bookings, hobbies, knowledge LMS, sports, religion, services. Each requires catalogs, content metadata, user interactions, and transaction logs.

## Administrator (school-level)
- **Tenant Context**: school profile, campuses, academic terms, enrollment capacity.
- **People Management**: staff assignments, teacher workloads, student cohorts, parent guardianship links.
- **Operational Workflows**: admissions pipeline, compliance tasks, attendance oversight, incident tracking.
- **Communication**: announcements, messaging threads, meeting schedules, notification preferences.
- **Customization**: school-level branding, integrations, resource libraries, permission overrides.

## Teacher
- **Academic Structure**: courses, sections, rosters, groups, seating charts.
- **Instructional Content**: assignments, templates, rubrics, lesson plans, curriculum standards, resources, files.
- **Assessment**: submissions, grading records, gradebook categories/scales, analytics KPIs.
- **Attendance & Alerts**: daily attendance logs, absence reports, at-risk flags, wellness check-ins.
- **Professional Development**: PD courses, goals, evaluations, observation records.
- **Communication**: messages, announcements, meetings, concierge interactions.
- **Preferences**: profile details, notification/grading preferences, integrations.

## Student
- **Identity & Enrollment**: profile data, guardians, school/program enrollment, sections, groups.
- **Academic Progress**: assignments, submissions, grades, GPA, attendance history, risk indicators.
- **Learning Resources**: course materials, media consumption, gamification progress, LMS courses/exams.
- **Support & Wellbeing**: wellness logs, guidance interactions, concierge summaries, interventions.
- **Activities**: clubs, events, sports teams, bookings.
- **Commerce & Services**: marketplace orders, bookings, hobby participation, lifestyle services.

## Parent / Guardian
- **Family Structure**: links to children, custody details, communication preferences.
- **Academic Visibility**: child progress, attendance, alerts, assignments, meetings.
- **Engagement**: parent portal usage, messaging threads, announcements, concierge interactions.
- **Commerce & Services**: marketplace purchases, service bookings, event participation.
- **Support**: access to knowledge base, support tickets, feedback submissions.

## Admissions Officer
- **Pipeline Management**: applicant records, statuses, tasks, interviews, decisions.
- **Documentation**: required submissions, uploaded files, verification logs.
- **Collaborative Notes**: reviewer assignments, comments, ratings.
- **Conversion Analytics**: funnel metrics, source attribution, yield.

## Individual (non-affiliated users)
- **Self-Service**: profile, interests, saved resources, bookings.
- **Conversion Paths**: onboarding flows to become students/parents, marketing leads, concierge interactions.

---
These requirements inform the entity-relationship model and migration scripts delivered alongside this document.
