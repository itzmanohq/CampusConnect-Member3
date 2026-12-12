/* CampusConnect — Standalone Faculty Navigation, Demo Auth & UI Utilities */
(function (global) {
  "use strict";

  const FACULTY_MENU = [
    ["Dashboard", "dashboard.html"],
    ["My Courses", "courses.html"],
    ["Attendance", "attendance.html"],
    ["Assignments", "assignments.html"],
    ["Student Submissions", "submissions.html"],
    ["Announcements", "announcements.html"]
  ];

  function safeHtml(value) {
    return String(value ?? "").replace(/[&<>"']/g, ch => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;"
    })[ch]);
  }

  function formatDate(dateString) {
    if (!dateString) return "—";
    const parsed = new Date(dateString.length === 10 ? `${dateString}T00:00:00` : dateString);
    if (Number.isNaN(parsed.getTime())) return dateString;
    return parsed.toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric"
    });
  }

  function formatDateTime(dateString) {
    if (!dateString) return "—";
    const parsed = new Date(dateString);
    if (Number.isNaN(parsed.getTime())) return dateString;
    return parsed.toLocaleString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit"
    });
  }

  function showAlert(container, message, type = "info") {
    if (!container) return;
    if (!message) {
      container.innerHTML = "";
      container.className = "fc-alert-host";
      return;
    }
    container.className = "fc-alert-host";
    container.innerHTML = `
      <div class="fc-alert fc-alert-${safeHtml(type)}" role="status" aria-live="polite">
        <span>${safeHtml(message)}</span>
        <button type="button" class="fc-alert-close" aria-label="Dismiss message">×</button>
      </div>
    `;
    const closeBtn = container.querySelector(".fc-alert-close");
    if (closeBtn) {
      closeBtn.addEventListener("click", () => {
        container.innerHTML = "";
      });
    }
  }

  function renderEmptyState({ icon = "📭", title, description, actionHtml = "" }) {
    return `
      <div class="fc-empty-state">
        <div class="fc-empty-icon" aria-hidden="true">${safeHtml(icon)}</div>
        <h3>${safeHtml(title)}</h3>
        <p>${safeHtml(description)}</p>
        ${actionHtml}
      </div>
    `;
  }

  function renderStatusBadge(status) {
    const normalized = String(status || "").toLowerCase();
    let variant = "neutral";
    if (normalized === "present" || normalized === "submitted" || normalized === "active") {
      variant = "success";
    } else if (normalized === "late") {
      variant = "warning";
    } else if (normalized === "absent" || normalized === "overdue") {
      variant = "danger";
    } else if (normalized === "pending") {
      variant = "info";
    }
    return `<span class="fc-badge fc-badge-${variant}">${safeHtml(status)}</span>`;
  }

  function renderDemoNotice(targetId = "demo-notice-slot") {
    const slot = document.getElementById(targetId);
    if (!slot || !global.FacultyAPI || global.FacultyAPI.config.mode !== "demo") return;
    slot.innerHTML = `
      <div class="fc-demo-banner">
        <span class="fc-badge fc-badge-info">Demo Mode</span>
        <span>${safeHtml(global.FacultyAPI.config.demoBannerText)}</span>
      </div>
    `;
  }

  function highlightSidebarLink(hrefName) {
    const sidebar = document.getElementById("app-sidebar");
    if (!sidebar) return;
    sidebar.querySelectorAll(".sidebar-link").forEach(link => {
      if (link.getAttribute("href") === hrefName) {
        link.classList.add("active");
      } else {
        link.classList.remove("active");
      }
    });
  }

  function openModal(modalId) {
    const modal = document.getElementById(modalId);
    if (!modal) return;
    modal.hidden = false;
    modal.classList.add("open");
    document.body.classList.add("fc-modal-open");
    const closeBtn = modal.querySelector("[data-modal-close]");
    if (closeBtn) closeBtn.focus();
  }

  function closeModal(modalId) {
    const modal = document.getElementById(modalId);
    if (!modal) return;
    modal.classList.remove("open");
    modal.hidden = true;
    document.body.classList.remove("fc-modal-open");
  }

  function bindModalEvents(modalId) {
    const modal = document.getElementById(modalId);
    if (!modal) return;

    modal.querySelectorAll("[data-modal-close]").forEach(btn => {
      btn.addEventListener("click", () => closeModal(modalId));
    });

    modal.addEventListener("click", event => {
      if (event.target === modal) closeModal(modalId);
    });

    document.addEventListener("keydown", event => {
      if (event.key === "Escape" && !modal.hidden) {
        closeModal(modalId);
      }
    });
  }

  function getQueryParam(name) {
    return new URLSearchParams(window.location.search).get(name);
  }

  function renderFacultyLoginScreen(existingNonFacultyUser) {
    const main = document.querySelector("main.app-main");
    const sidebar = document.getElementById("app-sidebar");
    const header = document.getElementById("app-header");

    if (sidebar) sidebar.classList.add("hidden-sidebar");
    if (header) {
      header.innerHTML = `
        <div class="app-header">
          <div class="app-header-left">
            <a href="dashboard.html" class="brand"><span class="brand-icon">CC</span><span>CampusConnect</span></a>
          </div>
          <div class="app-header-right">
            <span class="fc-badge fc-badge-info">Faculty Module</span>
          </div>
        </div>
      `;
    }

    if (!main) return;

    const roleNotice = existingNonFacultyUser
      ? `<div class="fc-alert fc-alert-warning" style="margin-bottom: 16px;">
           <span>Signed in as <strong>${safeHtml(existingNonFacultyUser.name)}</strong> (${safeHtml(existingNonFacultyUser.role)}). This portal requires a Faculty account.</span>
         </div>`
      : "";

    main.innerHTML = `
      <section class="fc-auth-wrap" aria-label="Faculty Demo Sign In">
        <div class="fc-auth-card">
          <h1>Faculty Portal Sign In</h1>
          <p class="fc-auth-subtitle">Sign in with the Faculty demo account to access courses, attendance, assignments, and announcements.</p>
          ${roleNotice}
          <div id="facultyDemoLoginAlert" class="fc-alert-host"></div>
          <form id="facultyDemoLoginForm" novalidate>
            <div class="fc-field">
              <label for="facultyDemoEmail">Faculty Email</label>
              <input type="email" id="facultyDemoEmail" class="fc-input" value="faculty@campus.com" autocomplete="username" required>
            </div>
            <div class="fc-field">
              <label for="facultyDemoPassword">Password</label>
              <input type="password" id="facultyDemoPassword" class="fc-input" value="faculty123" autocomplete="current-password" required>
            </div>
            <button type="submit" class="fc-btn fc-btn-primary" style="width: 100%;">Sign In to Faculty Portal</button>
          </form>
          <div class="fc-demo-creds">
            <strong>Demo Faculty Account</strong><br>
            Email: <code>faculty@campus.com</code><br>
            Password: <code>faculty123</code>
          </div>
        </div>
      </section>
    `;

    const loginForm = document.getElementById("facultyDemoLoginForm");
    const loginAlert = document.getElementById("facultyDemoLoginAlert");
    if (loginForm) {
      loginForm.addEventListener("submit", event => {
        event.preventDefault();
        const email = document.getElementById("facultyDemoEmail").value;
        const password = document.getElementById("facultyDemoPassword").value;
        const result = global.FacultyAPI.loginFacultyDemo(email, password);
        if (result.success) {
          window.location.reload();
        } else {
          showAlert(loginAlert, result.message, "error");
        }
      });
    }
  }

  function renderFacultyShell(user) {
    const header = document.getElementById("app-header");
    const sidebar = document.getElementById("app-sidebar");
    if (!header || !sidebar) return;

    header.innerHTML = `
      <div class="app-header">
        <div class="app-header-left">
          <button type="button" class="menu-toggle" id="menuToggle" aria-label="Toggle navigation"
            aria-expanded="false" aria-controls="app-sidebar">☰</button>
          <a href="dashboard.html" class="brand"><span class="brand-icon">CC</span><span>CampusConnect</span></a>
        </div>
        <div class="app-header-right">
          <span class="app-user">${safeHtml(user.name)} (${safeHtml(user.role)})</span>
          <button type="button" class="logout-btn" id="logoutButton">Logout</button>
        </div>
      </div>
    `;

    sidebar.classList.remove("hidden-sidebar");
    sidebar.innerHTML =
      `<div class="sidebar-heading">Faculty Menu</div>` +
      FACULTY_MENU.map(([name, url]) => `<a href="${url}" class="sidebar-link">${safeHtml(name)}</a>`).join("");

    const currentPage = window.location.pathname.split("/").pop() || "dashboard.html";
    highlightSidebarLink(currentPage);

    const toggle = document.getElementById("menuToggle");
    if (toggle) {
      toggle.addEventListener("click", () => {
        const open = sidebar.classList.toggle("open");
        toggle.setAttribute("aria-expanded", String(open));
      });
    }

    document.addEventListener("click", event => {
      if (
        sidebar.classList.contains("open") &&
        !sidebar.contains(event.target) &&
        toggle &&
        !toggle.contains(event.target)
      ) {
        sidebar.classList.remove("open");
        toggle.setAttribute("aria-expanded", "false");
      }
    });

    const logoutBtn = document.getElementById("logoutButton");
    if (logoutBtn) {
      logoutBtn.addEventListener("click", () => {
        global.FacultyAPI.logoutFacultyDemo();
        window.location.reload();
      });
    }
  }

  // Expose compatibility helpers used by page scripts
  global.escapeHTML = safeHtml;
  global.getCurrentUser = () => {
    const user = global.FacultyAPI ? global.FacultyAPI.getCurrentUser() : null;
    return user && user.role === "faculty" ? user : null;
  };

  global.FacultyUI = {
    safeHtml,
    formatDate,
    formatDateTime,
    showAlert,
    renderEmptyState,
    renderStatusBadge,
    renderDemoNotice,
    highlightSidebarLink,
    openModal,
    closeModal,
    bindModalEvents,
    getQueryParam
  };

  document.addEventListener("DOMContentLoaded", () => {
    if (!global.FacultyAPI) return;
    const sessionUser = global.FacultyAPI.ensureFacultyDemoSession();
    if (!sessionUser || sessionUser.role !== "faculty") {
      renderFacultyLoginScreen(sessionUser);
      return;
    }
    renderFacultyShell(sessionUser);
  });
})(window);
