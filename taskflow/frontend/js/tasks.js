let editingTaskId = null;
let currentPage = 1;
let totalPages = 1;

async function loadTasks(projectId, page = 1) {
  currentPage = page;
  const status = document.getElementById("filter-status")?.value || "";
  const priority = document.getElementById("filter-priority")?.value || "";
  const search = document.getElementById("search-tasks")?.value || "";

  try {
    const res = await axios.get(`/tasks/project/${projectId}`, {
      params: { status, priority, search, page, limit: 15 },
    });

    const { data, total, totalPages: tp } = res.data;
    totalPages = tp;

    const container = document.getElementById("tasks-list");
    const now = new Date();

    if (!data.length) {
      container.innerHTML = `<div class="empty-state"><div class="empty-icon">📋</div><p>Aucune tâche trouvée</p></div>`;
    } else {
      container.innerHTML = data.map((t) => {
        const isLate = t.deadline && new Date(t.deadline) < now && t.status !== "terminé";
        return `
          <div class="task-card ${isLate ? 'late' : ''}">
            <div class="task-card-left">
              <div class="task-card-title">${t.title}</div>
              <div class="task-card-meta">
                <span class="badge badge-${t.priority === 'haute' ? 'haute' : t.priority === 'moyenne' ? 'moyenne' : 'basse'}">${t.priority}</span>
                ${t.assignedTo ? `<span style="color:var(--text-muted);font-size:12px">👤 ${t.assignedTo.fullName}</span>` : ""}
                ${t.deadline ? `<span style="color:${isLate ? 'var(--danger)' : 'var(--text-muted)'};font-size:12px">📅 ${new Date(t.deadline).toLocaleDateString()}</span>` : ""}
                ${isLate ? `<span style="color:var(--danger);font-size:11px;font-weight:600">EN RETARD</span>` : ""}
              </div>
            </div>
            <div class="task-card-right">
              <select onchange="updateTaskStatus('${t._id}', this.value)">
                <option value="à faire" ${t.status === 'à faire' ? 'selected' : ''}>À faire</option>
                <option value="en cours" ${t.status === 'en cours' ? 'selected' : ''}>En cours</option>
                <option value="terminé" ${t.status === 'terminé' ? 'selected' : ''}>Terminé</option>
              </select>
              <button class="btn-sm" onclick="editTask('${t._id}')">✏️</button>
              <button class="btn-danger" onclick="deleteTask('${t._id}')">🗑️</button>
            </div>
          </div>
        `;
      }).join("");
    }

    renderPagination(total, tp);
  } catch (err) {
    console.error("Tasks error:", err);
  }
}

function renderPagination(total, tp) {
  const container = document.getElementById("pagination-controls");
  if (tp <= 1) { container.innerHTML = ""; return; }

  let html = `<button ${currentPage === 1 ? 'disabled' : ''} onclick="loadTasks('${currentProjectId}', ${currentPage - 1})">←</button>`;
  for (let i = 1; i <= tp; i++) {
    html += `<button class="${i === currentPage ? 'active' : ''}" onclick="loadTasks('${currentProjectId}', ${i})">${i}</button>`;
  }
  html += `<button ${currentPage === tp ? 'disabled' : ''} onclick="loadTasks('${currentProjectId}', ${currentPage + 1})">→</button>`;
  html += `<span>Total: ${total} tâches</span>`;
  container.innerHTML = html;
}

function filterTasks() {
  if (currentProjectId) loadTasks(currentProjectId, 1);
}

async function updateTaskStatus(taskId, status) {
  try {
    await axios.patch(`/tasks/${taskId}/status`, { status });
    loadTasks(currentProjectId, currentPage);
  } catch (err) {
    alert(err.response?.data?.message || "Erreur");
  }
}

async function editTask(taskId) {
  try {
    const res = await axios.get(`/tasks/${taskId}`);
    const t = res.data;
    editingTaskId = taskId;

    document.getElementById("task-modal-title").textContent = "Modifier la tâche";
    document.getElementById("task-title").value = t.title;
    document.getElementById("task-desc").value = t.description || "";
    document.getElementById("task-priority").value = t.priority;
    document.getElementById("task-status").value = t.status;
    document.getElementById("task-deadline").value = t.deadline ? t.deadline.slice(0, 10) : "";
    document.getElementById("task-assigned").value = t.assignedTo?._id || "";
    showModal("task-modal");
  } catch (err) {
    alert("Erreur lors du chargement de la tâche");
  }
}

async function saveTask() {
  const title = document.getElementById("task-title").value.trim();
  const description = document.getElementById("task-desc").value.trim();
  const priority = document.getElementById("task-priority").value;
  const status = document.getElementById("task-status").value;
  const deadline = document.getElementById("task-deadline").value;
  const assignedTo = document.getElementById("task-assigned").value;

  if (!title) return alert("Le titre est requis");

  try {
    if (editingTaskId) {
      await axios.put(`/tasks/${editingTaskId}`, {
        title, description, priority, status, deadline, assignedTo: assignedTo || null,
      });
    } else {
      await axios.post("/tasks", {
        title, description, priority, status, deadline,
        project: currentProjectId,
        assignedTo: assignedTo || null,
      });
    }

    clearDraft();
    hideModal("task-modal");
    editingTaskId = null;
    resetTaskForm();
    loadTasks(currentProjectId, currentPage);
  } catch (err) {
    alert(err.response?.data?.message || "Erreur lors de la sauvegarde");
  }
}

async function deleteTask(taskId) {
  if (!confirm("Supprimer cette tâche ?")) return;
  try {
    await axios.delete(`/tasks/${taskId}`);
    loadTasks(currentProjectId, currentPage);
  } catch (err) {
    alert(err.response?.data?.message || "Erreur");
  }
}

function resetTaskForm() {
  document.getElementById("task-modal-title").textContent = "Nouvelle tâche";
  document.getElementById("task-title").value = "";
  document.getElementById("task-desc").value = "";
  document.getElementById("task-priority").value = "basse";
  document.getElementById("task-status").value = "à faire";
  document.getElementById("task-deadline").value = "";
  document.getElementById("task-assigned").value = "";
}

// DRAFT FUNCTIONS
function getDraftKey() {
  return `draft_task_${currentProjectId}`;
}

function saveDraft() {
  if (!currentProjectId || editingTaskId) return;
  const draft = {
    title: document.getElementById("task-title").value,
    description: document.getElementById("task-desc").value,
    priority: document.getElementById("task-priority").value,
    status: document.getElementById("task-status").value,
    deadline: document.getElementById("task-deadline").value,
  };
  localStorage.setItem(getDraftKey(), JSON.stringify(draft));
}

function checkDraft() {
  if (!currentProjectId || editingTaskId) return;
  const saved = localStorage.getItem(getDraftKey());
  if (saved) {
    document.getElementById("draft-banner").style.display = "flex";
  }
}

function restoreDraft() {
  const saved = localStorage.getItem(getDraftKey());
  if (!saved) return;
  const draft = JSON.parse(saved);
  document.getElementById("task-title").value = draft.title || "";
  document.getElementById("task-desc").value = draft.description || "";
  document.getElementById("task-priority").value = draft.priority || "basse";
  document.getElementById("task-status").value = draft.status || "à faire";
  document.getElementById("task-deadline").value = draft.deadline || "";
  document.getElementById("draft-banner").style.display = "none";
}

function clearDraft() {
  if (currentProjectId) localStorage.removeItem(getDraftKey());
  document.getElementById("draft-banner").style.display = "none";
}

// Override showModal for task modal to check draft
const _origShowModal = window.showModal;
