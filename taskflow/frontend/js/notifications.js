let notifInterval = null;

async function loadNotifications() {
  try {
    const res = await axios.get("/notifications");
    const notifications = res.data;

    // Check localStorage for archived read notifications
    const archived = JSON.parse(localStorage.getItem("archived_notifications") || "[]");

    const unread = notifications.filter((n) => !n.read);
    const badge = document.getElementById("notif-badge");

    if (unread.length > 0) {
      badge.style.display = "flex";
      badge.textContent = unread.length > 9 ? "9+" : unread.length;
    } else {
      badge.style.display = "none";
    }

    renderNotifications(notifications);
  } catch (err) {
    console.error("Notifications error:", err);
  }
}

function renderNotifications(notifications) {
  const list = document.getElementById("notif-list");

  if (!notifications.length) {
    list.innerHTML = `<div style="padding:20px;text-align:center;color:var(--text-muted);font-size:13px">Aucune notification</div>`;
    return;
  }

  list.innerHTML = notifications.map((n) => `
    <div class="notif-item ${!n.read ? 'unread' : ''}" onclick="markRead('${n._id}')">
      <div>${n.message}</div>
      <div class="notif-time">${timeAgo(n.createdAt)}</div>
    </div>
  `).join("");
}

async function markRead(notifId) {
  try {
    const res = await axios.patch(`/notifications/${notifId}/read`);
    // Archive to localStorage
    const archived = JSON.parse(localStorage.getItem("archived_notifications") || "[]");
    archived.push(res.data);
    localStorage.setItem("archived_notifications", JSON.stringify(archived.slice(-100)));
    loadNotifications();
  } catch (err) {
    console.error("Mark read error:", err);
  }
}

async function markAllRead() {
  try {
    await axios.patch("/notifications/read-all");
    loadNotifications();
  } catch (err) {
    console.error("Mark all read error:", err);
  }
}

function toggleNotifPanel() {
  const panel = document.getElementById("notif-panel");
  const isVisible = panel.style.display !== "none";
  panel.style.display = isVisible ? "none" : "block";
  if (!isVisible) loadNotifications();
}

function startNotificationPolling() {
  loadNotifications();
  notifInterval = setInterval(loadNotifications, 30000);
}

function stopNotificationPolling() {
  if (notifInterval) clearInterval(notifInterval);
}

// Close panel when clicking outside
document.addEventListener("click", (e) => {
  const panel = document.getElementById("notif-panel");
  const bell = document.querySelector(".notif-bell");
  if (panel && bell && !panel.contains(e.target) && !bell.contains(e.target)) {
    panel.style.display = "none";
  }
});
