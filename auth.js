const AuthManager = {
  getCurrentUser: function () {
    return Storage.get("currentUser");
  },

  requireAuth: function () {
    const currentUser = this.getCurrentUser();
    if (!currentUser) {
      window.location.href = "login.html";
      return null;
    }
    return currentUser;
  },

  populateUserName: function () {
    const currentUser = this.getCurrentUser();
    if (!currentUser) return;
    document.querySelectorAll(".user-profile span").forEach((el) => {
      el.textContent = currentUser.name;
    });
  },

  attachLogout: function () {
    const logoutBtn = document.getElementById("btnLogout");
    if (logoutBtn) {
      logoutBtn.addEventListener("click", () => this.logout());
    }
  },

  logout: function () {
    Storage.remove("currentUser");
    window.location.href = "login.html";
  },
};

const initAuthUI = () => {
  AuthManager.attachLogout();
};

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initAuthUI);
} else {
  initAuthUI();
}


if (typeof module !== "undefined" && module.exports) {
  module.exports = {
    AuthManager,
  };
}
