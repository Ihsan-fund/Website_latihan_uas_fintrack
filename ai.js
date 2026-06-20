const InsightPage = {
  insightContainer: null,

  init: function () {
    AuthManager.requireAuth();
    AuthManager.populateUserName();
    this.insightContainer = document.getElementById("insightContainer");
    this.renderInsights();
  },

  getCurrentUser: function () {
    return AuthManager.getCurrentUser();
  },

  getTransactions: function () {
    const currentUser = this.getCurrentUser();
    const allTransactions = Storage.get("transactions") || [];
    if (!currentUser) return [];
    return allTransactions.filter((t) => t.userId === currentUser.id);
  },

  getSavingTarget: function () {
    const currentUser = this.getCurrentUser();
    if (!currentUser) return null;
    const allTargets = Storage.get("savingTargets") || [];
    return allTargets.find((item) => item.userId === currentUser.id) || null;
  },

  getCategoryLabel: function (categoryKey) {
    const category = AppData.categories.find((item) => item.key === categoryKey);
    return category ? category.label : categoryKey;
  },

  buildInsights: function () {
    const transactions = this.getTransactions();
    const target = this.getSavingTarget();
    const insights = [];

    if (transactions.length === 0) {
      return [
        {
          title: "🚀 Mulai Transaksi Anda",
          description:
            "Belum ada transaksi. Tambahkan pemasukan atau pengeluaran di halaman Transaksi untuk mendapatkan insight otomatis.",
          className: "info",
        },
      ];
    }

    const incomeTransactions = transactions.filter((t) => t.type === "income");
    const expenseTransactions = transactions.filter((t) => t.type === "expense");
    const totalIncome = incomeTransactions.reduce((sum, t) => sum + (t.amount || 0), 0);
    const totalExpense = expenseTransactions.reduce((sum, t) => sum + (t.amount || 0), 0);
    const balance = totalIncome - totalExpense;

    if (totalExpense > totalIncome) {
      insights.push({
        title: "⚠ Pengeluaran Lebih Besar dari Pemasukan",
        description:
          "Pengeluaran Anda saat ini melebihi pemasukan. Pertimbangkan meninjau kembali pengeluaran untuk menjaga saldo tetap positif.",
        className: "warning",
      });
    } else {
      insights.push({
        title: "✅ Kondisi Keuangan Stabil",
        description:
          `Saldo bersih Anda saat ini ${Formatter.formatCurrency(balance)}. Teruskan kebiasaan baik untuk menjaga pemasukan lebih besar dari pengeluaran.`,
        className: "success",
      });
    }

    const expenseByCategory = expenseTransactions.reduce((acc, transaction) => {
      acc[transaction.category] = (acc[transaction.category] || 0) + (transaction.amount || 0);
      return acc;
    }, {});

    const topCategoryEntry = Object.entries(expenseByCategory).sort((a, b) => b[1] - a[1])[0];
    if (topCategoryEntry) {
      const [categoryKey, amount] = topCategoryEntry;
      insights.push({
        title: `🔥 Pengeluaran Terbesar: ${this.getCategoryLabel(categoryKey)}`,
        description: `Kategori ${this.getCategoryLabel(categoryKey)} adalah pengeluaran terbesar Anda dengan total ${Formatter.formatCurrency(amount)}. Perhatikan pos ini untuk menekan pengeluaran.`,
        className: "money",
      });
    }

    const averageExpense = expenseTransactions.length > 0
      ? totalExpense / expenseTransactions.length
      : 0;

    insights.push({
      title: "📊 Rata-rata Pengeluaran",
      description:
        `Rata-rata pengeluaran per transaksi adalah ${Formatter.formatCurrency(Math.round(averageExpense))}. Periksa transaksi yang sering muncul untuk mengelola anggaran lebih baik.`,
      className: "info",
    });

    if (target) {
      const progress = target.targetAmount > 0
        ? Math.min((target.currentAmount / target.targetAmount) * 100, 100)
        : 0;
      const status = progress >= 80 ? "cukup dekat" : progress >= 50 ? "sedang berjalan" : "baru mulai";

      insights.push({
        title: "💰 Progress Tabungan",
        description: `Target tabungan "${target.name}" sudah tercapai ${Math.round(progress)}%. Status: ${status}. Teruskan menabung untuk mencapai tujuan.`,
        className: "success",
      });
    }

    if (balance < 0) {
      insights.push({
        title: "⚠ Kurangi Pengeluaran",
        description:
          "Saldo Anda berada di posisi negatif. Prioritaskan pengeluaran penting saja sampai pemasukan kembali seimbang.",
        className: "warning",
      });
    }

    return insights;
  },

  renderInsights: function () {
    if (!this.insightContainer) return;
    this.insightContainer.innerHTML = "";

    const insights = this.buildInsights();
    insights.forEach((item) => {
      const card = document.createElement("div");
      card.classList.add("insight-card", item.className);
      card.innerHTML = `
        <h3>${item.title}</h3>
        <p>${item.description}</p>
      `;
      this.insightContainer.appendChild(card);
    });
  },
};

document.addEventListener("DOMContentLoaded", () => {
  InsightPage.init();
});