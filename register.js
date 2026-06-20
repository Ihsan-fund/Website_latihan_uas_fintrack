const registerForm = document.getElementById("registerForm");
const fullNameInput = document.getElementById("fullName");
const registerEmailInput = document.getElementById("registerEmail");
const registerPasswordInput = document.getElementById("registerPassword");
const confirmPasswordInput = document.getElementById("confirmPassword");
const nameError = document.getElementById("nameError");
const emailError = document.getElementById("emailError");
const passwordError = document.getElementById("passwordError");
const confirmError = document.getElementById("confirmError");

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

  create: function (data) {
    const users = this.getAll();
    const newId = users.length > 0 ? Math.max(...users.map((u) => u.id)) + 1 : 1;
    const newUser = {
      id: newId,
      name: data.name,
      email: data.email,
      password: data.password,
    };
    users.push(newUser);
    Storage.set(this.storageKey, users);
    return newUser;
  },
};

UserManager.init();

function showError(inputElement, errorElement, message) {
  inputElement.parentElement.parentElement.classList.add("error");
  errorElement.textContent = message;
}

function clearError(inputElement, errorElement) {
  inputElement.parentElement.parentElement.classList.remove("error");
  errorElement.textContent = "";
}

fullNameInput.addEventListener("input", () => clearError(fullNameInput, nameError));
registerEmailInput.addEventListener("input", () => clearError(registerEmailInput, emailError));
registerPasswordInput.addEventListener("input", () => clearError(registerPasswordInput, passwordError));
confirmPasswordInput.addEventListener("input", () => clearError(confirmPasswordInput, confirmError));

registerForm.addEventListener("submit", function (e) {
  e.preventDefault();

  const name = fullNameInput.value.trim();
  const email = registerEmailInput.value.trim();
  const password = registerPasswordInput.value;
  const confirmPassword = confirmPasswordInput.value;

  let isValid = true;

  if (!name) {
    showError(fullNameInput, nameError, "Nama lengkap tidak boleh kosong");
    isValid = false;
  }

  if (!email) {
    showError(registerEmailInput, emailError, "Email tidak boleh kosong");
    isValid = false;
  } else if (!FormValidator.isValidEmail(email)) {
    showError(registerEmailInput, emailError, "Format email tidak valid");
    isValid = false;
  }

  if (!password) {
    showError(registerPasswordInput, passwordError, "Password tidak boleh kosong");
    isValid = false;
  } else if (!FormValidator.isStrongPassword(password)) {
    showError(registerPasswordInput, passwordError, "Password minimal 6 karakter");
    isValid = false;
  }

  if (!confirmPassword) {
    showError(confirmPasswordInput, confirmError, "Konfirmasi password tidak boleh kosong");
    isValid = false;
  } else if (confirmPassword !== password) {
    showError(confirmPasswordInput, confirmError, "Password tidak cocok");
    isValid = false;
  }

  if (!isValid) {
    Notification.error("Periksa kembali form pendaftaran");
    return;
  }

  if (UserManager.findByEmail(email)) {
    showError(registerEmailInput, emailError, "Email sudah terdaftar");
    Notification.error("Email sudah digunakan");
    return;
  }

  UserManager.create({ name, email, password });
  Notification.success("Pendaftaran berhasil! Silakan login.");

  setTimeout(() => {
    window.location.href = "login.html";
  }, 1200);
});