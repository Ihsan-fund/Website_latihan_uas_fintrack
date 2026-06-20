const Sidebar = {
  init() {
    this.sidebar = document.querySelector('.sidebar');
    this.toggleButton = document.getElementById('sidebarToggle');

    if (!this.sidebar || !this.toggleButton) return;

    this.toggleButton.addEventListener('click', () => {
      const isOpen = document.body.classList.toggle('sidebar-visible');
      this.toggleButton.setAttribute('aria-expanded', isOpen.toString());
    });

    document.addEventListener('click', (event) => {
      if (!document.body.classList.contains('sidebar-visible')) return;
      if (this.sidebar.contains(event.target) || this.toggleButton.contains(event.target)) return;
      document.body.classList.remove('sidebar-visible');
      this.toggleButton.setAttribute('aria-expanded', 'false');
    });
  }
};

document.addEventListener('DOMContentLoaded', () => Sidebar.init());
