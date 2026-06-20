const CategoryPage = {
  init: function () {
    const user = AuthManager.requireAuth();
    if (!user) return;
    AuthManager.populateUserName();
    this.renderCategories();
  },

  getTransactions: function () {
    return TransactionManager.getAll();
  },

  calculateSummary: function () {
    const transactions = this.getTransactions();
    return AppData.categories.map((category) => {
      const filtered = transactions.filter((t) => t.category === category.key);
      return {
        ...category,
        amount: filtered.reduce((sum, transaction) => sum + transaction.amount, 0),
        count: filtered.length,
      };
    });
  },

  renderCategories: function () {
    const categoryCards = document.getElementById("categoryCards");
    const summary = this.calculateSummary();

    categoryCards.innerHTML = summary
      .map(
        (category) => `
          <div class="card">
            <div class="card-header">
              <i class="fas ${category.icon}" style="color: ${category.color};"></i>
              <h3>${category.label}</h3>
            </div>
            <p style="color: #94a3b8; font-size: 14px;">
              ${category.count} transaksi • ${Formatter.formatCurrency(category.amount)}
            </p>
          </div>
        `
      )
      .join("");
  },
};

document.addEventListener("DOMContentLoaded", function () {
  CategoryPage.init();
});
