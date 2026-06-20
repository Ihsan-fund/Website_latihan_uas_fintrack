// FORM VALIDATION HELPERS
const FormValidator = {
  // Validate email format
  isValidEmail: (email) => {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(email);
  },

  // Validate password strength
  isStrongPassword: (password) => {
    return password.length >= 6;
  },

  // Clear error state
  clearError: (inputElement, errorElement) => {
    inputElement.parentElement.parentElement.classList.remove("error");
    if (errorElement) errorElement.textContent = "";
  },

  // Set error state
  setError: (inputElement, errorElement, message) => {
    inputElement.parentElement.parentElement.classList.add("error");
    if (errorElement) errorElement.textContent = message;
  },
};

// NOTIFICATION HELPERS
const Notification = {
  // Show success message
  success: (message, duration = 3000) => {
    Notification._show(message, "success", duration);
  },

  // Show error message
  error: (message, duration = 3000) => {
    Notification._show(message, "danger", duration);
  },

  // Show warning message
  warning: (message, duration = 3000) => {
    Notification._show(message, "warning", duration);
  },

  // Show info message
  info: (message, duration = 3000) => {
    Notification._show(message, "info", duration);
  },

  // Internal show method
  _show: (message, type, duration) => {
    const alertDiv = document.createElement("div");
    alertDiv.className = `alert alert-${type} animate-slide-in`;
    alertDiv.style.position = "fixed";
    alertDiv.style.top = "90px";
    alertDiv.style.right = "20px";
    alertDiv.style.maxWidth = "400px";
    alertDiv.style.zIndex = "99999";

    const iconMap = {
      success: "fa-check-circle",
      danger: "fa-exclamation-circle",
      warning: "fa-warning",
      info: "fa-info-circle",
    };

    alertDiv.innerHTML = `
      <i class="fas ${iconMap[type]}"></i>
      <span>${message}</span>
    `;

    document.body.appendChild(alertDiv);

    setTimeout(() => {
      alertDiv.style.animation = "fadeIn 0.3s reverse";
      setTimeout(() => alertDiv.remove(), 300);
    }, duration);
  },
};

// FORMAT HELPERS
const Formatter = {
  // Format currency to Indonesian format
  formatCurrency: (value) => {
    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      minimumFractionDigits: 0,
    }).format(value);
  },

  // Format date to Indonesian format
  formatDate: (date) => {
    return new Intl.DateTimeFormat("id-ID", {
      year: "numeric",
      month: "long",
      day: "numeric",
    }).format(new Date(date));
  },

  // Format time to Indonesian format
  formatTime: (date) => {
    return new Intl.DateTimeFormat("id-ID", {
      hour: "2-digit",
      minute: "2-digit",
    }).format(new Date(date));
  },
};

const AppData = {
  categories: [
    { key: "gaji", label: "Gaji", icon: "fa-wallet", color: "#16a34a" },
    { key: "makanan", label: "Makanan", icon: "fa-utensils", color: "#f97316" },
    { key: "transport", label: "Transport", icon: "fa-car", color: "#3b82f6" },
    { key: "hiburan", label: "Hiburan", icon: "fa-gamepad", color: "#a855f7" },
    { key: "kesehatan", label: "Kesehatan", icon: "fa-hospital", color: "#0ea5e9" },
    { key: "utilitas", label: "Utilitas", icon: "fa-bolt", color: "#facc15" },
    { key: "lainnya", label: "Lainnya", icon: "fa-tags", color: "#64748b" },
  ],
};

// STORAGE HELPERS
const Storage = {
  // Save to localStorage
  set: (key, value) => {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (e) {
      console.error("Storage error:", e);
    }
  },

  // Get from localStorage
  get: (key) => {
    try {
      const item = localStorage.getItem(key);
      return item ? JSON.parse(item) : null;
    } catch (e) {
      console.error("Storage error:", e);
      return null;
    }
  },

  // Remove from localStorage
  remove: (key) => {
    try {
      localStorage.removeItem(key);
    } catch (e) {
      console.error("Storage error:", e);
    }
  },

  // Clear all localStorage
  clear: () => {
    try {
      localStorage.clear();
    } catch (e) {
      console.error("Storage error:", e);
    }
  },
};

// DOM HELPERS
const DOM = {
  // Get element by ID
  id: (id) => document.getElementById(id),

  // Get element by class
  class: (className) => document.querySelector(`.${className}`),

  // Get all elements by class
  classAll: (className) => document.querySelectorAll(`.${className}`),

  // Create element
  create: (tag, className = "", content = "") => {
    const el = document.createElement(tag);
    if (className) el.className = className;
    if (content) el.innerHTML = content;
    return el;
  },

  // Hide element
  hide: (element) => {
    element.style.display = "none";
  },

  // Show element
  show: (element, display = "block") => {
    element.style.display = display;
  },

  // Toggle element visibility
  toggle: (element) => {
    element.style.display =
      element.style.display === "none" ? "block" : "none";
  },

  // Add class
  addClass: (element, className) => {
    element.classList.add(className);
  },

  // Remove class
  removeClass: (element, className) => {
    element.classList.remove(className);
  },

  // Toggle class
  toggleClass: (element, className) => {
    element.classList.toggle(className);
  },

  // Set multiple attributes
  setAttributes: (element, attributes) => {
    Object.keys(attributes).forEach((key) => {
      element.setAttribute(key, attributes[key]);
    });
  },
};

// DARK MODE HELPER
const DarkMode = {
  toggle: () => {
    const isDark = Storage.get("darkMode") || false;
    const newState = !isDark;
    Storage.set("darkMode", newState);
    DarkMode.apply(newState);
  },

  apply: (isDark) => {
    const html = document.documentElement;
    if (isDark) {
      html.classList.add("dark-mode");
    } else {
      html.classList.remove("dark-mode");
    }
  },

  init: () => {
    const isDark = Storage.get("darkMode") || false;
    DarkMode.apply(isDark);

    const darkToggle = DOM.id("darkToggle");
    if (darkToggle) {
      darkToggle.addEventListener("click", DarkMode.toggle);
    }
  },
};

// Initialize dark mode on page load
document.addEventListener("DOMContentLoaded", () => {
  DarkMode.init();
});

// Export for use in other files
if (typeof module !== "undefined" && module.exports) {
  module.exports = {
    FormValidator,
    Notification,
    Formatter,
    Storage,
    DOM,
    DarkMode,
  };
}
