/**
 * Renewable Solar Farm Management System - Shared UI Helper Module
 * Provides layout injection, toasts, modals, confirmation dialogs, table search,
 * and keyboard accessibility (Escape key, backdrop click).
 * Theme: Black + Electric Blue + Shiny Metallic Silver.
 */

const UI = {
  toastContainer: null,

  /**
   * Escape a value for safe insertion into innerHTML.
   * Use this for any database-originated text placed inside template literals.
   * Numbers are returned as-is after conversion; strings are HTML-escaped.
   */
  esc(value) {
    if (value === null || value === undefined) return '';
    const str = String(value);
    return str
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  },

  initLayout(activePage = 'dashboard') {
    // 1. Render Toast Container
    if (!this.toastContainer) {
      this.toastContainer = document.createElement('div');
      this.toastContainer.className = 'toast-container';
      document.body.appendChild(this.toastContainer);
    }

    // 2. Render Sidebar
    const sidebarEl = document.getElementById('sidebar-container');
    if (sidebarEl) {
      sidebarEl.innerHTML = `
        <aside class="sidebar" id="app-sidebar">
          <div class="sidebar-header">
            <div class="sidebar-logo" title="Solar Farm Management System">☀</div>
            <div>
              <div class="sidebar-title">Solar Farm</div>
              <div class="sidebar-subtitle">DBMS Management</div>
            </div>
          </div>
          <nav class="sidebar-nav">
            <div class="nav-section-title">Overview</div>
            <a href="/index.html" class="nav-link ${activePage === 'dashboard' ? 'active' : ''}">
              <svg class="nav-icon" viewBox="0 0 24 24"><path d="M3 13h8V3H3v10zm0 8h8v-6H3v6zm10 0h8V11h-8v10zm0-18v6h8V3h-8z"/></svg>
              Dashboard
            </a>

            <div class="nav-section-title">Grid & Distribution</div>
            <a href="/substations.html" class="nav-link ${activePage === 'substations' ? 'active' : ''}">
              <svg class="nav-icon" viewBox="0 0 24 24"><path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"/></svg>
              Substations
            </a>
            <a href="/arrays.html" class="nav-link ${activePage === 'arrays' ? 'active' : ''}">
              <svg class="nav-icon" viewBox="0 0 24 24"><path d="M4 4h7v7H4zm9 0h7v7h-7zm-9 9h7v7H4zm9 0h7v7h-7z"/></svg>
              Solar Arrays
            </a>
            <a href="/feeds.html" class="nav-link ${activePage === 'feeds' ? 'active' : ''}">
              <svg class="nav-icon" viewBox="0 0 24 24"><path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z"/></svg>
              Power Grid Feeds
            </a>

            <div class="nav-section-title">Equipment & Assets</div>
            <a href="/panels.html" class="nav-link ${activePage === 'panels' ? 'active' : ''}">
              <svg class="nav-icon" viewBox="0 0 24 24"><path d="M6.05 8.05L4.64 6.64 3.22 8.05l1.41 1.41 1.42-1.41zM12 4h-2v4h2V4zm6.95 2.64l-1.41 1.41 1.41 1.41 1.41-1.41-1.41-1.41zM12 10.5a5.5 5.5 0 100 11 5.5 5.5 0 000-11z"/></svg>
              Solar Panels
            </a>
            <a href="/inverters.html" class="nav-link ${activePage === 'inverters' ? 'active' : ''}">
              <svg class="nav-icon" viewBox="0 0 24 24"><path d="M19 3H5a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2V5a2 2 0 00-2-2zm-7 14l-4-4h3V7h2v6h3l-4 4z"/></svg>
              Inverters
            </a>

            <div class="nav-section-title">Operations & Logs</div>
            <a href="/maintenance.html" class="nav-link ${activePage === 'maintenance' ? 'active' : ''}">
              <svg class="nav-icon" viewBox="0 0 24 24"><path d="M22.7 19l-9.1-9.1c.9-2.3.4-5-1.5-6.9-2-2-5-2.4-7.4-1.3L9 6 6 9 1.6 4.7C.5 7.1.9 10.1 2.9 12.1c1.9 1.9 4.6 2.4 6.9 1.5l9.1 9.1c.4.4 1 .4 1.4 0l2.3-2.3c.5-.4.5-1.1.1-1.4z"/></svg>
              Maintenance Records
            </a>
            <a href="/energy.html" class="nav-link ${activePage === 'energy' ? 'active' : ''}">
              <svg class="nav-icon" viewBox="0 0 24 24"><path d="M16 6l2.29 2.29-4.88 4.88-4-4L2 16.59 3.41 18l6-6 4 4 6.3-6.29L22 12V6z"/></svg>
              Energy Readings
            </a>

            <div class="nav-section-title">System</div>
            <a href="/profile.html" class="nav-link ${activePage === 'profile' ? 'active' : ''}">
              <svg class="nav-icon" viewBox="0 0 24 24"><path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z"/></svg>
              Admin Profile
            </a>
          </nav>
        </aside>
      `;
    }

    // 3. Render Topbar
    const topbarEl = document.getElementById('topbar-container');
    if (topbarEl) {
      topbarEl.innerHTML = `
        <header class="topbar">
          <div class="topbar-left">
            <button class="mobile-menu-btn" id="mobile-toggle" aria-label="Toggle navigation">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor"><path d="M3 18h18v-2H3v2zm0-5h18v-2H3v2zm0-7v2h18V6H3z"/></svg>
            </button>
            <div class="breadcrumb">
              <span>Solar Farm</span>
              <span class="breadcrumb-sep">/</span>
              <span class="breadcrumb-current" id="breadcrumb-page-title">${activePage.charAt(0).toUpperCase() + activePage.slice(1)}</span>
            </div>
          </div>
          <div class="topbar-right">
            <div class="db-status-badge" id="db-status-indicator" title="MySQL Connection Status">
              <span class="db-status-dot"></span>
              <span id="db-status-text">Checking DB...</span>
            </div>
            <div class="user-profile-menu">
              <a href="/profile.html" style="text-decoration: none; display: flex; align-items: center; gap: 8px;">
                <div class="user-avatar" id="nav-user-initial">A</div>
                <span class="user-name" id="nav-user-name">Administrator</span>
              </a>
              <button class="btn btn-secondary btn-sm" id="logout-btn" title="Sign out" style="margin-left: 8px;">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M17 7l-1.41 1.41L18.17 11H8v2h10.17l-2.58 2.58L17 17l5-5zM4 5h8V3H4c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h8v-2H4V5z"/></svg>
                Logout
              </button>
            </div>
          </div>
        </header>
      `;

      // Setup mobile hamburger toggle
      const mobileBtn = document.getElementById('mobile-toggle');
      const sidebar = document.getElementById('app-sidebar');
      if (mobileBtn && sidebar) {
        mobileBtn.addEventListener('click', () => {
          sidebar.classList.toggle('open');
        });
      }

      // Setup logout button
      const logoutBtn = document.getElementById('logout-btn');
      if (logoutBtn) {
        logoutBtn.addEventListener('click', async () => {
          await API.logout();
        });
      }

      // Check DB health
      this.checkDatabaseHealth();
    }

    // 4. Global Accessibility: Escape key closes any active modal
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        const activeModals = document.querySelectorAll('.modal-overlay.active');
        activeModals.forEach(m => m.classList.remove('active'));
      }
    });

    // 5. Global Accessibility: Backdrop click closes modal
    document.addEventListener('click', (e) => {
      if (e.target.classList.contains('modal-overlay') && e.target.classList.contains('active')) {
        e.target.classList.remove('active');
      }
    });
  },

  async checkDatabaseHealth() {
    try {
      const res = await API.getHealth();
      const textEl = document.getElementById('db-status-text');
      const badgeEl = document.getElementById('db-status-indicator');
      if (textEl && badgeEl) {
        if (res.database && res.database.connected) {
          textEl.textContent = 'MySQL Connected';
          badgeEl.style.backgroundColor = 'var(--accent-green-bg)';
          badgeEl.style.color = 'var(--accent-green)';
          badgeEl.style.borderColor = 'var(--accent-green-border)';
        } else {
          textEl.textContent = 'MySQL Offline';
          badgeEl.style.backgroundColor = 'var(--accent-danger-bg)';
          badgeEl.style.color = 'var(--accent-danger)';
          badgeEl.style.borderColor = 'var(--accent-danger-border)';
        }
      }
    } catch {
      const textEl = document.getElementById('db-status-text');
      const badgeEl = document.getElementById('db-status-indicator');
      if (textEl) textEl.textContent = 'Server Offline';
      if (badgeEl) {
        badgeEl.style.backgroundColor = 'var(--accent-danger-bg)';
        badgeEl.style.color = 'var(--accent-danger)';
        badgeEl.style.borderColor = 'var(--accent-danger-border)';
      }
    }
  },

  async requireAuthentication() {
    const auth = await API.checkAuth();
    if (!auth.authenticated) {
      window.location.href = '/login.html';
      return null;
    }
    // Update user display in topbar
    const nameEl = document.getElementById('nav-user-name');
    const initialEl = document.getElementById('nav-user-initial');
    if (auth.user) {
      if (nameEl) nameEl.textContent = auth.user.displayName || auth.user.username;
      if (initialEl) initialEl.textContent = (auth.user.username || 'A').charAt(0).toUpperCase();
    }
    return auth.user;
  },

  showToast(message, type = 'info') {
    if (!this.toastContainer) {
      this.toastContainer = document.createElement('div');
      this.toastContainer.className = 'toast-container';
      document.body.appendChild(this.toastContainer);
    }

    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    const symbol = type === 'success' ? '✔' : type === 'error' ? '✖' : 'ℹ';
    const symbolColor = type === 'success' ? 'var(--accent-green)' : type === 'error' ? 'var(--accent-danger)' : 'var(--bright-blue)';

    const symbolSpan = document.createElement('span');
    symbolSpan.style.cssText = `font-weight: 700; color: ${symbolColor}; font-size: 1.1rem; line-height: 1;`;
    symbolSpan.textContent = symbol;

    const msgDiv = document.createElement('div');
    msgDiv.textContent = message;

    toast.appendChild(symbolSpan);
    toast.appendChild(msgDiv);

    // Click to dismiss immediately
    toast.style.cursor = 'pointer';
    toast.addEventListener('click', () => {
      toast.remove();
    });

    this.toastContainer.appendChild(toast);

    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transform = 'translateY(10px)';
      toast.style.transition = 'all 0.25s ease';
      setTimeout(() => toast.remove(), 250);
    }, 4000);
  },

  createStatusBadge(status) {
    const s = String(status || '').toLowerCase();
    let badgeClass = 'badge-standby';
    if (s === 'operational' || s === 'active') {
      badgeClass = 'badge-operational';
    } else if (s === 'maintenance') {
      badgeClass = 'badge-maintenance';
    } else if (s === 'inactive' || s === 'offline' || s === 'failed' || s === 'error') {
      badgeClass = 'badge-inactive';
    }
    return `<span class="badge ${badgeClass}">${this.esc(status)}</span>`;
  },

  setupTableSearch(inputId, tableId, countBadgeId = null) {
    const input = document.getElementById(inputId);
    const table = document.getElementById(tableId);
    if (!input || !table) return;

    const countBadge = countBadgeId
      ? document.getElementById(countBadgeId)
      : table.closest('.table-card')?.querySelector('[id$="-count-badge"]');

    input.addEventListener('input', () => {
      const query = input.value.toLowerCase().trim();
      const tbody = table.querySelector('tbody');
      if (!tbody) return;

      const rows = tbody.querySelectorAll('tr:not(.empty-search-row)');
      let visibleCount = 0;

      rows.forEach(row => {
        const text = row.textContent.toLowerCase();
        const matches = text.includes(query);
        row.style.display = matches ? '' : 'none';
        if (matches) visibleCount++;
      });

      // Handle empty search feedback
      let emptyRow = tbody.querySelector('.empty-search-row');
      if (visibleCount === 0 && rows.length > 0) {
        if (!emptyRow) {
          emptyRow = document.createElement('tr');
          emptyRow.className = 'empty-search-row';
          const colSpan = table.querySelectorAll('thead th').length || 6;
          const td = document.createElement('td');
          td.colSpan = colSpan;
          td.style.cssText = 'text-align: center; color: var(--metallic-silver); padding: 32px 16px;';
          const msg = document.createTextNode('No records match your search: ');
          const strong = document.createElement('strong');
          strong.textContent = `"${input.value}"`;
          td.appendChild(msg);
          td.appendChild(strong);
          emptyRow.appendChild(td);
          tbody.appendChild(emptyRow);
        } else {
          emptyRow.style.display = '';
          emptyRow.querySelector('strong').textContent = `"${input.value}"`;
        }
      } else if (emptyRow) {
        emptyRow.style.display = 'none';
      }

      // Update badge
      if (countBadge) {
        if (query) {
          countBadge.textContent = `${visibleCount} of ${rows.length} record(s) matching`;
        } else {
          countBadge.textContent = `${rows.length} record(s) found`;
        }
      }
    });
  },

  setButtonLoading(button, isLoading, loadingText = 'Processing...') {
    if (!button) return;
    if (isLoading) {
      button.dataset.originalText = button.innerHTML;
      button.disabled = true;
      button.innerHTML = `
        <span class="spinner" style="width: 14px; height: 14px; margin: 0; display: inline-block; vertical-align: middle; border-width: 2px;"></span>
        <span style="margin-left: 6px;">${loadingText}</span>
      `;
    } else {
      button.disabled = false;
      if (button.dataset.originalText) {
        button.innerHTML = button.dataset.originalText;
      }
    }
  },

  showConfirmDialog({ title, message, onConfirm }) {
    let overlay = document.getElementById('confirm-modal-overlay');
    if (!overlay) {
      overlay = document.createElement('div');
      overlay.id = 'confirm-modal-overlay';
      overlay.className = 'modal-overlay';
      overlay.innerHTML = `
        <div class="modal" style="max-width: 440px;" role="dialog" aria-modal="true" aria-labelledby="confirm-modal-title">
          <div class="modal-header">
            <h3 class="modal-title" id="confirm-modal-title">Confirm Action</h3>
            <button class="modal-close" id="confirm-modal-close" aria-label="Close dialog">&times;</button>
          </div>
          <div class="modal-body" id="confirm-modal-body" style="color: var(--text-muted); font-size: 0.92rem; line-height: 1.5;">Are you sure?</div>
          <div class="modal-footer">
            <button class="btn btn-secondary" id="confirm-modal-cancel">Cancel</button>
            <button class="btn btn-danger" id="confirm-modal-ok">Confirm Delete</button>
          </div>
        </div>
      `;
      document.body.appendChild(overlay);
    }

    document.getElementById('confirm-modal-title').textContent = title || 'Confirm Deletion';
    document.getElementById('confirm-modal-body').textContent = message || 'Are you sure you want to delete this record?';

    const closeDialog = () => {
      overlay.classList.remove('active');
    };

    document.getElementById('confirm-modal-close').onclick = closeDialog;
    document.getElementById('confirm-modal-cancel').onclick = closeDialog;

    const okBtn = document.getElementById('confirm-modal-ok');
    okBtn.onclick = async () => {
      closeDialog();
      if (typeof onConfirm === 'function') {
        await onConfirm();
      }
    };

    overlay.classList.add('active');
    // Focus Cancel by default for safety
    document.getElementById('confirm-modal-cancel').focus();
  }
};
