## Teacher — KPIs & Data Fields by Left Subnav

### Dashboard → Today
- KPIs: Classes Today, Assignments Due, Messages
- Fields: period, section_id, tasks[], notifications[]

### Dashboard → Analytics
- KPIs: Avg Grade, Pass Rate, Late Rate
- Fields: section_id, avg_grade, pass_rate, late_submissions

### Dashboard → Alerts
- KPIs: At‑risk Students, Missing Work
- Fields: student_id, risk_score, missing_assignments

### Classes → Sections
- KPIs: Sections, Avg Class Size
- Fields: section_id, course_id, roster_count

### Classes → Roster
- KPIs: Attendance %, Missing Work %
- Fields: student_id, attendance_pct, missing_count

### Classes → Groups
- KPIs: Groups, Group Size
- Fields: group_id, members[]

### Gradebook → Overview
- KPIs: On‑time Graded %, Avg Score
- Fields: assignment_id, score, graded_at

### Gradebook → Categories
- KPIs: Weight Balance, Category Avg
- Fields: category_id, weight, avg_score

### Gradebook → Scales
- KPIs: Scale Coverage
- Fields: scale_id, thresholds[]

### Assignments → List
- KPIs: Due This Week, Late %
- Fields: assignment_id, class_id, due_at, status

### Assignments → Create
- KPIs: Rubric Criteria, Avg Completion Time
- Fields: title, instructions, rubric[], points, due_at

### Assignments → Templates
- KPIs: Reuse %, Avg Score Delta
- Fields: template_id, usage_count

### Attendance → Take
- KPIs: Submitted %, Absence Rate
- Fields: date, period, status_by_student{}

### Attendance → Reports
- KPIs: Excused vs Unexcused, Chronic Absence %
- Fields: student_id, absences[], reasons

### Planning → Planner
- KPIs: Planned Lessons, Coverage %
- Fields: lesson_id, date, objectives[], activities[]

### Planning → Curriculum
- KPIs: Standards Coverage %, Alignment Score
- Fields: standard_id, lesson_ids[]

### Planning → Rubrics
- KPIs: Rubrics, Avg Criterion Score
- Fields: rubric_id, criteria[]

### Resources → Library
- KPIs: Views, Downloads
- Fields: resource_id, title, tags[], url

### Resources → My Files
- KPIs: Storage Used, Files
- Fields: file_id, name, size_bytes, url

### Communication → Messages
- KPIs: Threads, Response Time
- Fields: thread_id, participants[], last_message_at

### Communication → Announcements
- KPIs: Reach, Views
- Fields: post_id, channel, audience

### Communication → Meetings
- KPIs: Sessions, Avg Duration
- Fields: meeting_id, start_at, end_at, attendees[]

### Development → PD
- KPIs: Hours, Compliance %
- Fields: course_id, hours, completed_at

### Development → Goals
- KPIs: On‑track %, Completed
- Fields: goal_id, status, progress

### Development → Evaluations
- KPIs: Observations, Avg Rating
- Fields: evaluation_id, observer_id, ratings[]

### Settings → Profile
- KPIs: Completeness %, Updates
- Fields: bio, contact, photo_url

### Settings → Preferences
- KPIs: Notifications Enabled, Defaults
- Fields: notif_prefs{}, grading_prefs{}

### Settings → Integrations
- KPIs: Connected Apps
- Fields: provider, scopes[], last_sync_at

