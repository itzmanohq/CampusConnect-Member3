# CampusConnect — Member 3 (Faculty Module & Announcements)

This repository contains **only Member 3's standalone Faculty Module & Announcements** implementation for the **CampusConnect** college portal project. All Member 1 common-system files have been removed so this module runs independently with its own self-contained CSS, navigation, demo authentication, and sample dataset.

---

## Folder Structure

```text
member 3/
├── README-MEMBER3.md
├── css/
│   └── faculty.css
├── data/
│   └── member3-sample-data.json
├── faculty/
│   ├── announcements.html
│   ├── assignments.html
│   ├── attendance.html
│   ├── courses.html
│   ├── dashboard.html
│   └── submissions.html
└── js/
    ├── faculty-announcements.js
    ├── faculty-api.js
    ├── faculty-assignments.js
    ├── faculty-attendance.js
    ├── faculty-courses.js
    ├── faculty-dashboard.js
    ├── faculty-submissions.js
    └── faculty-ui.js
```

---

## Features

1. **Faculty Dashboard (`faculty/dashboard.html`)**
   - Personalized welcome greeting for the signed-in faculty member.
   - Live summary metrics for Assigned Courses, Unique Enrolled Students, Assignments, and Announcements.
   - Assigned courses list with quick links to Attendance and Course Details, recent announcements feed, and Student Submissions overview bar.
2. **My Courses (`faculty/courses.html`)**
   - Displays faculty-assigned courses with search (code, title, department, room) and Department / Semester filters.
   - Course Details modal displaying course description, metadata, enrolled student roster with attendance %, and course assignments.
3. **Attendance Management (`faculty/attendance.html`)**
   - Select course and date (prevents future dates) to load enrolled students with Present/Absent toggles and bulk shortcuts.
   - Prevents duplicate attendance entries for the same `courseId` and `date` in both UI and `FacultyAPI.saveAttendance`.
   - Filterable Attendance History table with a Session Details modal.
4. **Assignment Management (`faculty/assignments.html`)**
   - Validated form to create assignments (title, course, deadline, max marks, description) with duplicate-submit protection.
   - Automatically initializes `Pending` submission tracking records for all students enrolled in the selected course.
   - Search and course filtering with direct links to Student Submissions.
5. **Student Submissions (`faculty/submissions.html`)**
   - Displays student name, roll number, email, assignment/course details, deadline, submission timestamp, and `Submitted`, `Late`, or `Pending` status badges.
   - Includes summary KPIs, multi-field filters, and an Inspect modal.
6. **Announcements (`faculty/announcements.html`)**
   - Create and publish announcements targeting `All Students & Faculty`, `All Students`, `Faculty Only`, or a specific assigned course.
   - Audience/keyword filters and ownership-checked deletion via confirmation modal (faculty can delete their own announcements; admin announcements remain read-only).

---

## Standalone Architecture

- **Self-Contained Styling (`css/faculty.css`)**: Includes all design tokens, typography, portal header, responsive sidebar drawer, cards, tables, badges, forms, and modals without depending on external CSS files.
- **Faculty Navigation & Demo Auth (`js/faculty-ui.js` & `js/faculty-api.js`)**:
  - Automatically initializes the default Faculty demo session (`faculty@campus.com` / `faculty123`) on first load so `faculty/dashboard.html` opens directly with Live Server.
  - Renders the shared portal header, responsive sidebar navigation across all six Faculty pages, and a standalone Faculty Demo Sign-In view when logged out.
- **Sample Data & Persistence (`data/member3-sample-data.json`)**:
  - Loaded via `fetch("../data/member3-sample-data.json")` and cached temporarily in browser `localStorage` under `campusConnectData` for interactive CRUD testing.

---

## How to Run with VS Code Live Server

1. Open this project folder in **VS Code**.
2. Install/enable the **Live Server** extension.
3. Right-click `faculty/dashboard.html` and choose **Open with Live Server**.
4. The dashboard opens automatically in Faculty Demo Mode (`Faculty Member`).
   - If you click **Logout**, sign back in using `faculty@campus.com` / `faculty123`.

---

## Backend Integration Readiness

All data access is centralized in `js/faculty-api.js` (`window.FacultyAPI`) with `API_CONFIG.mode` (`"demo"` vs `"api"`) and `API_CONFIG.baseUrl` (`"/api/v1"`). When integrating a backend REST API, replace the demo `localStorage` logic in `FacultyAPI` with `apiRequest(...)` calls to:

- `GET /api/v1/faculty/:facultyId/dashboard`
- `GET /api/v1/faculty/:facultyId/courses`
- `GET /api/v1/courses/:courseId` and `GET /api/v1/courses/:courseId/students`
- `GET /api/v1/attendance?courseId=...&date=...`, `GET /api/v1/attendance/history`, `POST /api/v1/attendance`
- `GET /api/v1/assignments`, `POST /api/v1/assignments`
- `GET /api/v1/submissions`
- `GET /api/v1/announcements`, `POST /api/v1/announcements`, `DELETE /api/v1/announcements/:id`
