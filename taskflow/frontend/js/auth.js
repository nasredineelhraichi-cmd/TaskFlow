async function login() {
  const email = document.getElementById("login-email").value;
  const password = document.getElementById("login-password").value;
  const errEl = document.getElementById("login-error");
  errEl.textContent = "";

  try {
    const res = await axios.post("/auth/login", { email, password });
    localStorage.setItem("token", res.data.token);
    localStorage.setItem("user", JSON.stringify(res.data.user));
    initApp();
  } catch (err) {
    errEl.textContent = err.response?.data?.message || "Erreur de connexion";
  }
}

async function register() {
  const fullName = document.getElementById("reg-name").value;
  const email = document.getElementById("reg-email").value;
  const password = document.getElementById("reg-password").value;
  const errEl = document.getElementById("register-error");
  errEl.textContent = "";

  try {
    const res = await axios.post("/auth/register", { fullName, email, password });
    localStorage.setItem("token", res.data.token);
    localStorage.setItem("user", JSON.stringify(res.data.user));
    initApp();
  } catch (err) {
    const errors = err.response?.data?.errors;
    errEl.textContent = errors ? errors[0].msg : (err.response?.data?.message || "Erreur");
  }
}

function logout() {
  localStorage.removeItem("token");
  localStorage.removeItem("user");
  document.getElementById("app-section").style.display = "none";
  document.getElementById("auth-section").style.display = "flex";
}

function showRegister() {
  document.getElementById("login-form").style.display = "none";
  document.getElementById("register-form").style.display = "block";
}

function showLogin() {
  document.getElementById("register-form").style.display = "none";
  document.getElementById("login-form").style.display = "block";
}
