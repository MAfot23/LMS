const USERS_KEY = "simple_login_users";
const SESSION_KEY = "simple_login_session";

// Seed a default demo user if none exist yet
function getUsers() {
  const raw = localStorage.getItem(USERS_KEY);
  if (raw) {
    try {
      return JSON.parse(raw);
    } catch {
      return [];
    }
  }
  const defaultUsers = [
    {
      name: "Demo User",
      email: "demo@example.com",
      password: "password123",
    },
  ];
  localStorage.setItem(USERS_KEY, JSON.stringify(defaultUsers));
  return defaultUsers;
}

function saveUsers(users) {
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
}

function getActiveSession() {
  const raw =
    localStorage.getItem(SESSION_KEY) || sessionStorage.getItem(SESSION_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

function saveSession(user, remember) {
  const payload = JSON.stringify({ name: user.name, email: user.email });
  if (remember) {
    localStorage.setItem(SESSION_KEY, payload);
    sessionStorage.removeItem(SESSION_KEY);
  } else {
    sessionStorage.setItem(SESSION_KEY, payload);
    localStorage.removeItem(SESSION_KEY);
  }
}

function clearSession() {
  localStorage.removeItem(SESSION_KEY);
  sessionStorage.removeItem(SESSION_KEY);
}

// DOM Elements
const authCard = document.getElementById("auth-card");
const dashboardCard = document.getElementById("dashboard-card");
const authForm = document.getElementById("auth-form");
const formTitle = document.getElementById("form-title");
const formSubtitle = document.getElementById("form-subtitle");
const nameGroup = document.getElementById("name-group");
const nameInput = document.getElementById("name");
const emailInput = document.getElementById("email");
const passwordInput = document.getElementById("password");
const togglePasswordBtn = document.getElementById("toggle-password");
const rememberGroup = document.getElementById("remember-group");
const rememberMeCheckbox = document.getElementById("remember-me");
const submitBtn = document.getElementById("submit-btn");
const demoHint = document.getElementById("demo-hint");
const toggleText = document.getElementById("toggle-text");
const toggleModeBtn = document.getElementById("toggle-mode-btn");
const alertBox = document.getElementById("alert-box");
const userAvatar = document.getElementById("user-avatar");
const userName = document.getElementById("user-name");
const userEmail = document.getElementById("user-email");
const logoutBtn = document.getElementById("logout-btn");

let isSignUpMode = false;

function showAlert(message, type = "error") {
  alertBox.textContent = message;
  alertBox.className = `alert ${type}`;
}

function clearAlert() {
  alertBox.textContent = "";
  alertBox.className = "alert hidden";
}

function setMode(signUp) {
  isSignUpMode = signUp;
  clearAlert();
  authForm.reset();

  if (isSignUpMode) {
    formTitle.textContent = "Create an account";
    formSubtitle.textContent = "Sign up to get started";
    nameGroup.classList.remove("hidden");
    nameInput.required = true;
    rememberGroup.classList.add("hidden");
    demoHint.classList.add("hidden");
    submitBtn.textContent = "Sign Up";
    passwordInput.autocomplete = "new-password";
    toggleText.textContent = "Already have an account?";
    toggleModeBtn.textContent = "Sign In";
  } else {
    formTitle.textContent = "Welcome back";
    formSubtitle.textContent = "Sign in to your account to continue";
    nameGroup.classList.add("hidden");
    nameInput.required = false;
    rememberGroup.classList.remove("hidden");
    demoHint.classList.remove("hidden");
    submitBtn.textContent = "Sign In";
    passwordInput.autocomplete = "current-password";
    toggleText.textContent = "Don't have an account?";
    toggleModeBtn.textContent = "Sign Up";
  }
}

function showDashboard(user) {
  userName.textContent = user.name;
  userEmail.textContent = user.email;
  userAvatar.textContent = (user.name || "U").trim().charAt(0).toUpperCase();
  authCard.classList.add("hidden");
  dashboardCard.classList.remove("hidden");
}

function showAuth() {
  dashboardCard.classList.add("hidden");
  authCard.classList.remove("hidden");
}

// Event Listeners
togglePasswordBtn.addEventListener("click", () => {
  const isHidden = passwordInput.type === "password";
  passwordInput.type = isHidden ? "text" : "password";
  togglePasswordBtn.textContent = isHidden ? "Hide" : "Show";
  togglePasswordBtn.setAttribute(
    "aria-label",
    isHidden ? "Hide password" : "Show password"
  );
});

toggleModeBtn.addEventListener("click", () => {
  setMode(!isSignUpMode);
});

authForm.addEventListener("submit", (event) => {
  event.preventDefault();
  clearAlert();

  const name = nameInput.value.trim();
  const email = emailInput.value.trim().toLowerCase();
  const password = passwordInput.value;

  if (!email || !email.includes("@")) {
    showAlert("Please enter a valid email address.");
    return;
  }

  if (password.length < 6) {
    showAlert("Password must be at least 6 characters long.");
    return;
  }

  const users = getUsers();

  if (isSignUpMode) {
    if (!name) {
      showAlert("Please enter your full name.");
      return;
    }

    const exists = users.some((u) => u.email === email);
    if (exists) {
      showAlert("An account with this email already exists.");
      return;
    }

    const newUser = { name, email, password };
    users.push(newUser);
    saveUsers(users);
    saveSession(newUser, true);
    showDashboard(newUser);
    return;
  }

  // Sign In flow
  const matchedUser = users.find(
    (u) => u.email === email && u.password === password
  );

  if (!matchedUser) {
    showAlert("Invalid email or password.");
    return;
  }

  saveSession(matchedUser, rememberMeCheckbox.checked);
  showDashboard(matchedUser);
});

logoutBtn.addEventListener("click", () => {
  clearSession();
  setMode(false);
  showAuth();
  showAlert("You have been signed out.", "success");
});

// Initialize view on page load
const existingSession = getActiveSession();
if (existingSession) {
  showDashboard(existingSession);
} else {
  setMode(false);
  showAuth();
}
