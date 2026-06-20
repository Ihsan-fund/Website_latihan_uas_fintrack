// TRANSAKSI CRUD SYSTEM
const TransactionManager = {
  storageKey: "transactions",

  // Initialize storage collection if missing
  init: function () {
    if (!Storage.get(this.storageKey)) {
      Storage.set(this.storageKey, []);
    }
  },

  // Get all stored transactions regardless of user
  getAllGlobal: function () {
    return Storage.get(this.storageKey) || [];
  },

  // Get only current user's transactions
  getAll: function () {
    const currentUser = AuthManager.getCurrentUser();
    if (!currentUser) return [];
    return this.getAllGlobal().filter((t) => t.userId === currentUser.id);
  },

  // Get transaction by ID for the current user
  getById: function (id) {
    const currentUser = AuthManager.getCurrentUser();
    const transactions = this.getAllGlobal();
    const transaction = transactions.find((t) => t.id === parseInt(id));
    return transaction && currentUser && transaction.userId === currentUser.id ? transaction : null;
  },

  // Create transaction for current user
  create: function (data) {
    const currentUser = AuthManager.getCurrentUser();
    if (!currentUser) return null;

    const transactions = this.getAllGlobal();
    const newId = transactions.length > 0 ? Math.max(...transactions.map((t) => t.id)) + 1 : 1;

    const newTransaction = {
      id: newId,
      userId: currentUser.id,
      name: data.name,
      amount: parseFloat(data.amount),
      type: data.type,
      category: data.category,
      date: data.date,
    };

    transactions.push(newTransaction);
    Storage.set(this.storageKey, transactions);
    // Notify other components in same window that transactions changed
    window.dispatchEvent(new Event('transactionsUpdated'));
    return newTransaction;
  },

  // Update transaction for current user
  update: function (id, data) {
    const currentUser = AuthManager.getCurrentUser();
    const transactions = this.getAllGlobal();
    const index = transactions.findIndex((t) => t.id === parseInt(id) && t.userId === currentUser?.id);

    if (index !== -1) {
      transactions[index] = {
        ...transactions[index],
        name: data.name,
        amount: parseFloat(data.amount),
        type: data.type,
        category: data.category,
        date: data.date,
      };
      Storage.set(this.storageKey, transactions);
      // Notify other components in same window that transactions changed
      window.dispatchEvent(new Event('transactionsUpdated'));
      return transactions[index];
    }
    return null;
  },

  // Delete transaction for current user
  delete: function (id) {
    const currentUser = AuthManager.getCurrentUser();
    const transactions = this.getAllGlobal();
    const filtered = transactions.filter((t) => !(t.id === parseInt(id) && t.userId === currentUser?.id));
    Storage.set(this.storageKey, filtered);
    // Notify other components in same window that transactions changed
    window.dispatchEvent(new Event('transactionsUpdated'));
    return true;
  },

  // Search transactions for current user
  search: function (query) {
    const transactions = this.getAll();
    const lowerQuery = query.toLowerCase();

    return transactions.filter((t) =>
      t.name.toLowerCase().includes(lowerQuery) ||
      t.category.toLowerCase().includes(lowerQuery)
    );
  },
};

// UI CONTROLLER
const TransactionUI = {
  modal: null,
  deleteModal: null,
  deleteId: null,
  currentEditId: null,

  init: function () {
    TransactionManager.init();
    AuthManager.requireAuth();
    AuthManager.populateUserName();
    this.cacheElements();
    this.attachEventListeners();
    this.renderTransactions();
    this.setTodayDate();
  },

  cacheElements: function () {
    this.modal = document.getElementById("transactionModal");
    this.deleteModal = document.getElementById("deleteModal");
    this.form = document.getElementById("transactionForm");
    this.tableBody = document.getElementById("tableBody");
    this.emptyState = document.getElementById("emptyState");
    this.addBtn = document.getElementById("btnAddTransaction");
    this.closeBtn = document.getElementById("closeModal");
    this.cancelBtn = document.getElementById("cancelBtn");
    this.confirmDeleteBtn = document.getElementById("confirmDelete");
    this.cancelDeleteBtn = document.getElementById("cancelDelete");
    this.searchInput = document.getElementById("searchInput");
    this.nameInput = document.getElementById("transactionName");
    this.amountInput = document.getElementById("transactionAmount");
    this.typeInput = document.getElementById("transactionType");
    this.categoryInput = document.getElementById("transactionCategory");
    this.dateInput = document.getElementById("transactionDate");
    this.idInput = document.getElementById("transactionId");

    this.categoryInput.innerHTML = `
      <option value="">-- Pilih Kategori --</option>
      ${AppData.categories
        .map((category) => `<option value="${category.key}">${category.label}</option>`)
        .join("")}
    `;
  },

  attachEventListeners: function () {
    if (!this.addBtn) {
      console.error("Transaksi: btnAddTransaction tidak ditemukan");
      return;
    }

    this.addBtn.addEventListener("click", () => this.openAddModal());
    this.closeBtn.addEventListener("click", () => this.closeModal());
    this.cancelBtn.addEventListener("click", () => this.closeModal());
    this.cancelDeleteBtn.addEventListener("click", () => this.closeDeleteModal());
    this.form.addEventListener("submit", (e) => this.handleFormSubmit(e));
    this.confirmDeleteBtn.addEventListener("click", () => this.confirmDelete());
    this.searchInput.addEventListener("input", (e) => this.handleSearch(e));

    this.tableBody.addEventListener("click", (e) => {
      const editBtn = e.target.closest(".btn-edit");
      const deleteBtn = e.target.closest(".btn-delete");
      if (editBtn) {
        const id = editBtn.dataset.id;
        if (id) this.openEditModal(id);
      }
      if (deleteBtn) {
        const id = deleteBtn.dataset.id;
        if (id) this.openDeleteModal(id);
      }
    });

    // Close modal saat klik di luar modal
    window.addEventListener("click", (e) => {
      if (e.target === this.modal) this.closeModal();
      if (e.target === this.deleteModal) this.closeDeleteModal();
    });
  },

  setTodayDate: function () {
    const today = new Date().toISOString().split("T")[0];
    this.dateInput.value = today;
  },

  openAddModal: function () {
    this.currentEditId = null;
    this.idInput.value = "";
    this.form.reset();
    this.setTodayDate();
    document.getElementById("modalTitle").textContent = "Tambah Transaksi";
    DOM.addClass(this.modal, "active");
  },

  openEditModal: function (id) {
    const transaction = TransactionManager.getById(id);
    if (!transaction) return;

    this.currentEditId = id;
    this.idInput.value = id;
    this.nameInput.value = transaction.name;
    this.amountInput.value = transaction.amount;
    this.typeInput.value = transaction.type;
    this.categoryInput.value = transaction.category;
    this.dateInput.value = transaction.date;

    document.getElementById("modalTitle").textContent = "Edit Transaksi";
    DOM.addClass(this.modal, "active");
  },

  closeModal: function () {
    DOM.removeClass(this.modal, "active");
    this.form.reset();
    this.currentEditId = null;
  },

  handleFormSubmit: function (e) {
    e.preventDefault();

    const formData = {
      name: this.nameInput.value.trim(),
      amount: this.amountInput.value,
      type: this.typeInput.value,
      category: this.categoryInput.value,
      date: this.dateInput.value,
    };

    // Validation
    if (!formData.name) {
      Notification.error("Nama transaksi tidak boleh kosong");
      return;
    }
    if (formData.amount <= 0) {
      Notification.error("Nominal harus lebih besar dari 0");
      return;
    }
    if (!formData.type) {
      Notification.error("Tipe transaksi harus dipilih");
      return;
    }
    if (!formData.category) {
      Notification.error("Kategori harus dipilih");
      return;
    }

    if (this.currentEditId) {
      // Update
      TransactionManager.update(this.currentEditId, formData);
      Notification.success("Transaksi berhasil diperbarui");
    } else {
      // Create
      TransactionManager.create(formData);
      Notification.success("Transaksi berhasil ditambahkan");
    }

    this.closeModal();
    this.renderTransactions();
  },

  openDeleteModal: function (id) {
    this.deleteId = id;
    DOM.addClass(this.deleteModal, "active");
  },

  closeDeleteModal: function () {
    DOM.removeClass(this.deleteModal, "active");
    this.deleteId = null;
  },

  confirmDelete: function () {
    if (this.deleteId) {
      TransactionManager.delete(this.deleteId);
      Notification.success("Transaksi berhasil dihapus");
      this.closeDeleteModal();
      this.renderTransactions();
    }
  },

  handleSearch: function (e) {
    const query = e.target.value;
    if (query.trim() === "") {
      this.renderTransactions();
    } else {
      const results = TransactionManager.search(query);
      this.renderTable(results);
    }
  },

  renderTransactions: function () {
    const transactions = TransactionManager.getAll();
    this.renderTable(transactions);
  },

  renderTable: function (transactions) {
    if (transactions.length === 0) {
      this.tableBody.innerHTML = "";
      DOM.show(this.emptyState);
      return;
    }

    DOM.hide(this.emptyState);

    this.tableBody.innerHTML = transactions
      .map((t) => {
        const typeClass = t.type === "income" ? "badge-income" : "badge-expense";
        const typeLabel = t.type === "income" ? "Pemasukan" : "Pengeluaran";
        const amountClass = t.type === "income" ? "amount-income" : "amount-expense";
        const amount = Formatter.formatCurrency(t.amount);
        const date = Formatter.formatDate(t.date);
        const categoryLabel = this.getCategoryLabel(t.category);

        return `
          <tr>
            <td>${date}</td>
            <td>${t.name}</td>
            <td>${categoryLabel}</td>
            <td><span class="${typeClass}">${typeLabel}</span></td>
            <td class="${amountClass}">${amount}</td>
            <td>
              <div class="action-buttons">
                        <button type="button" class="btn-edit" data-id="${t.id}">
                  <i class="fas fa-edit"></i> Edit
                </button>
                <button type="button" class="btn-delete" data-id="${t.id}">
                  <i class="fas fa-trash"></i> Hapus
                </button>
              </div>
            </td>
          </tr>
        `;
      })
      .join("");
  },

  getCategoryLabel: function (category) {
    const categoryMap = {
      gaji: "💼 Gaji",
      makanan: "🍔 Makanan",
      transport: "🚗 Transport",
      hiburan: "🎮 Hiburan",
      kesehatan: "🏥 Kesehatan",
      utilitas: "💡 Utilitas",
      lainnya: "📌 Lainnya",
    };
    return categoryMap[category] || category;
  },
};

window.TransactionUI = TransactionUI;

function initTransactionUI() {
  if (!window.TransactionUI) {
    console.error("TransactionUI tidak tersedia");
    return;
  }
  window.TransactionUI.init();
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initTransactionUI);
} else {
  initTransactionUI();
}