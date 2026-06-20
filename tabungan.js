const SavingsManager = {
  storageKey: "savingTargets",

  getAllGlobal: function () {
    return Storage.get(this.storageKey) || [];
  },

  getByUser: function () {
    const currentUser = AuthManager.getCurrentUser();
    if (!currentUser) return null;
    return this.getAllGlobal().find((item) => item.userId === currentUser.id) || null;
  },

  saveForUser: function (target) {
    const currentUser = AuthManager.getCurrentUser();
    if (!currentUser) return null;

    const allTargets = this.getAllGlobal();
    const existing = allTargets.find((item) => item.userId === currentUser.id);

    if (existing) {
      existing.name = target.name;
      existing.targetAmount = target.targetAmount;
      existing.currentAmount = target.currentAmount;
    } else {
      allTargets.push({
        userId: currentUser.id,
        name: target.name,
        targetAmount: target.targetAmount,
        currentAmount: target.currentAmount,
      });
    }

    Storage.set(this.storageKey, allTargets);
    return this.getByUser();
  },
};

const SavingsPage = {
  init: function () {
    const user = AuthManager.requireAuth();
    if (!user) return;
    AuthManager.populateUserName();
    this.cacheElements();
    this.bindEvents();
    this.loadTarget();
  },

  cacheElements: function () {
    this.title = document.getElementById("savingTitle");
    this.meta = document.getElementById("savingMeta");
    this.progressText = document.getElementById("savingProgressText");
    this.progressFill = document.getElementById("savingProgress");
    this.percentLabel = document.getElementById("savingPercent");
    this.form = document.getElementById("savingForm");
    this.nameInput = document.getElementById("savingName");
    this.targetInput = document.getElementById("savingTargetAmount");
    this.currentInput = document.getElementById("savingCurrentAmount");
  },

  bindEvents: function () {
    this.form.addEventListener("submit", (e) => this.handleSubmit(e));
  },

  loadTarget: function () {
    const target = SavingsManager.getByUser();
    if (target) {
      this.nameInput.value = target.name;
      this.targetInput.value = target.targetAmount;
      this.currentInput.value = target.currentAmount;
      this.renderTargetCard(target);
    } else {
      this.renderTargetCard(null);
    }
  },

  handleSubmit: function (e) {
    e.preventDefault();

    const name = this.nameInput.value.trim();
    const targetAmount = Number(this.targetInput.value);
    const currentAmount = Number(this.currentInput.value);

    if (!name) {
      Notification.error("Nama tujuan tidak boleh kosong");
      return;
    }
    if (targetAmount <= 0) {
      Notification.error("Target harus lebih besar dari 0");
      return;
    }
    if (currentAmount < 0) {
      Notification.error("Nominal terkumpul tidak boleh negatif");
      return;
    }

    const saved = SavingsManager.saveForUser({
      name,
      targetAmount,
      currentAmount,
    });

    if (saved) {
      this.renderTargetCard(saved);
      Notification.success("Target tabungan berhasil disimpan");
    }
  },

  renderTargetCard: function (target) {
    if (!target) {
      this.title.textContent = "Target Tabungan";
      this.meta.textContent = "Belum ada target tabungan. Isi form di bawah untuk mulai.";
      this.progressText.textContent = "Terkumpul: Rp 0";
      this.percentLabel.textContent = "0% Tercapai";
      this.progressFill.style.width = "0%";
      return;
    }

    const percent = target.targetAmount > 0 ? Math.min((target.currentAmount / target.targetAmount) * 100, 100) : 0;
    this.title.textContent = target.name;
    this.meta.textContent = `Target: ${Formatter.formatCurrency(target.targetAmount)}`;
    this.progressText.textContent = `Terkumpul: ${Formatter.formatCurrency(target.currentAmount)}`;
    this.percentLabel.textContent = `${Math.round(percent)}% Tercapai`;
    this.progressFill.style.width = `${percent}%`;
  },
};

document.addEventListener("DOMContentLoaded", function () {
  SavingsPage.init();
});
