const loginForm = document.getElementById("loginForm");
const emailInput = document.getElementById("email");
const passwordInput = document.getElementById("password");
const emailError = document.getElementById("emailError");
const passwordError = document.getElementById("passwordError");
const submitBtn = document.getElementById("submitBtn");

const UserManager = {
  storageKey: "users",

  init: function () {
    if (!Storage.get(this.storageKey)) {
      const initialUsers = [
        {
          id: 1,
          name: "Demo User",
          email: "demo@fintrack.com",
          password: "demo123456",
        },
      ];
      Storage.set(this.storageKey, initialUsers);
    }
  },

  getAll: function () {
    return Storage.get(this.storageKey) || [];
  },

  findByEmail: function (email) {
    const users = this.getAll();
    return users.find((user) => user.email.toLowerCase() === email.toLowerCase());
  },
};

UserManager.init();

// Real-time validation
emailInput.addEventListener("blur", function () {
  if (this.value.trim() === "") {
    FormValidator.setError(this, emailError, "Email tidak boleh kosong");
  } else if (!FormValidator.isValidEmail(this.value)) {
    FormValidator.setError(this, emailError, "Format email tidak valid");
  } else {
    FormValidator.clearError(this, emailError);
  }
});

passwordInput.addEventListener("blur", function () {
  if (this.value.trim() === "") {
    FormValidator.setError(this, passwordError, "Password tidak boleh kosong");
  } else if (!FormValidator.isStrongPassword(this.value)) {
    FormValidator.setError(this, passwordError, "Password minimal 6 karakter");
  } else {
    FormValidator.clearError(this, passwordError);
  }
});

// Clear error when user types
emailInput.addEventListener("input", function () {
  if (this.parentElement.parentElement.classList.contains("error")) {
    FormValidator.clearError(this, emailError);
  }
});

passwordInput.addEventListener("input", function () {
  if (this.parentElement.parentElement.classList.contains("error")) {
    FormValidator.clearError(this, passwordError);
  }
});

// Form submission
loginForm.addEventListener("submit", function (e) {
  e.preventDefault();

  let isValid = true;

  // Validate email
  if (emailInput.value.trim() === "") {
    FormValidator.setError(emailInput, emailError, "Email tidak boleh kosong");
    isValid = false;
  } else if (!FormValidator.isValidEmail(emailInput.value)) {
    FormValidator.setError(emailInput, emailError, "Format email tidak valid");
    isValid = false;
  } else {
    FormValidator.clearError(emailInput, emailError);
  }

  // Validate password
  if (passwordInput.value.trim() === "") {
    FormValidator.setError(passwordInput, passwordError, "Password tidak boleh kosong");
    isValid = false;
  } else if (!FormValidator.isStrongPassword(passwordInput.value)) {
    FormValidator.setError(passwordInput, passwordError, "Password minimal 6 karakter");
    isValid = false;
  } else {
    FormValidator.clearError(passwordInput, passwordError);
  }

  if (!isValid) {
    Notification.error("Mohon perbaiki error di atas", 2000);
    return;
  }

  const user = UserManager.findByEmail(emailInput.value.trim());
  if (!user) {
    FormValidator.setError(emailInput, emailError, "Email tidak terdaftar");
    Notification.error("Akun tidak ditemukan. Silakan daftar terlebih dahulu.");
    submitBtn.disabled = false;
    submitBtn.innerHTML = '<i class="fas fa-sign-in-alt"></i> Login';
    return;
  }

  if (user.password !== passwordInput.value) {
    FormValidator.setError(passwordInput, passwordError, "Password salah");
    Notification.error("Password tidak cocok.");
    submitBtn.disabled = false;
    submitBtn.innerHTML = '<i class="fas fa-sign-in-alt"></i> Login';
    return;
  }

  submitBtn.disabled = true;
  submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Loading...';

  setTimeout(() => {
    Storage.set("currentUser", { id: user.id, name: user.name, email: user.email });
    Notification.success("Login berhasil! Mengalihkan...");
    setTimeout(() => {
      window.location.href = "dashboard.html";
    }, 1000);
  }, 800);
});