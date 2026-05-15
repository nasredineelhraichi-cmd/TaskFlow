// Initialize app on load
window.addEventListener("load", () => {
  const token = localStorage.getItem("token");
  const user = localStorage.getItem("user");

  if (token && user) {
    initApp();
  }
});

function initApp() {
  const user = JSON.parse(localStorage.getItem("user"));
  document.getElementById("auth-section").style.display = "none";
  document.getElementById("app-section").style.display = "block";
  document.getElementById("user-name").textContent = user.fullName;

  showPage("dashboard");
  startNotificationPolling();
}

function showPage(page) {
  // Hide all pages
  document.querySelectorAll(".page").forEach((p) => (p.style.display = "none"));

  // Update nav
  document.querySelectorAll(".nav-btn").forEach((b) => b.classList.remove("active"));

  if (page === "dashboard") {
    document.getElementById("page-dashboard").style.display = "block";
    document.querySelectorAll(".nav-btn")[0].classList.add("active");
    loadDashboard();
  } else if (page === "projects") {
    document.getElementById("page-projects").style.display = "block";
    document.querySelectorAll(".nav-btn")[1].classList.add("active");
    loadProjects();
  } else if (page === "project-detail") {
    document.getElementById("page-project-detail").style.display = "block";
  }
}

function showModal(id) {
  document.getElementById(id).style.display = "flex";

  // Check draft when opening task modal
  if (id === "task-modal" && !editingTaskId) {
    resetTaskForm();
    checkDraft();
  }
}

function hideModal(id) {
  document.getElementById(id).style.display = "none";
  if (id === "task-modal") {
    editingTaskId = null;
    resetTaskForm();
  }
  if (id === "project-modal") {
    editingProjectId = null;
    document.getElementById("proj-title").value = "";
    document.getElementById("proj-desc").value = "";
    document.getElementById("proj-deadline").value = "";
    document.getElementById("proj-status").value = "actif";
    document.getElementById("project-modal-title").textContent = "Nouveau projet";
  }
}

// Close modal on overlay click
document.addEventListener("click", (e) => {
  if (e.target.classList.contains("modal-overlay")) {
    e.target.style.display = "none";
  }
});

// Keyboard shortcuts
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") {
    document.querySelectorAll(".modal-overlay").forEach((m) => {
      if (m.style.display !== "none") hideModal(m.id);
    });
  }
});
