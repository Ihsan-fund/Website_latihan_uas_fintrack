// DASHBOARD SUMMARY

const DashboardSummary = {
  init: function () {
    this.updateSummary();
    // Update setiap kali ada perubahan transaksi
    window.addEventListener("storage", () => this.updateSummary());
    // Also listen for same-window updates dispatched by TransactionManager
    window.addEventListener("transactionsUpdated", () => this.updateSummary());

    // Attach logout button if present
    const logoutBtn = document.getElementById("btnLogout");
    if (logoutBtn) {
      logoutBtn.addEventListener("click", () => {
        if (typeof AuthManager !== "undefined" && AuthManager.logout) {
          AuthManager.logout();
        } else {
          Storage.remove("currentUser");
          window.location.href = "login.html";
        }
      });
    }
  },


  updateSummary: function () {
    const currentUser = AuthManager.getCurrentUser();
    const transactions = (Storage.get("transactions") || []).filter(
      (t) => currentUser && t.userId === currentUser.id
    );

    let totalIncome = 0;
    let totalExpense = 0;
    let totalBalance = 0;

    transactions.forEach((t) => {
      if (t.type === "income") {
        totalIncome += t.amount;
      } else {
        totalExpense += t.amount;
      }
    });

    totalBalance = totalIncome - totalExpense;

    // Update DOM
    const balanceEl = document.querySelector(".card:nth-child(1) h2");
    const incomeEl = document.querySelector(".card:nth-child(2) h2");
    const expenseEl = document.querySelector(".card:nth-child(3) h2");

    if (balanceEl) balanceEl.textContent = Formatter.formatCurrency(totalBalance);
    if (incomeEl) incomeEl.textContent = Formatter.formatCurrency(totalIncome);
    if (expenseEl) expenseEl.textContent = Formatter.formatCurrency(totalExpense);
  },
};

// Initialize on page load
document.addEventListener("DOMContentLoaded", function () {
  DashboardSummary.init();
});
