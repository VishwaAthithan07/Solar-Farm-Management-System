/**
 * Renewable Solar Farm Management System - API Client Helper
 * Shared vanilla JavaScript API layer connecting frontend pages to Express endpoints.
 */

const API = {
  baseUrl: '/api',

  async request(endpoint, options = {}) {
    const config = {
      headers: {
        'Content-Type': 'application/json',
        ...(options.headers || {})
      },
      ...options
    };

    try {
      const response = await fetch(`${this.baseUrl}${endpoint}`, config);
      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        // If unauthenticated on protected routes, redirect to login
        if (response.status === 401 && !window.location.pathname.endsWith('login.html')) {
          window.location.href = '/login.html';
          return null;
        }

        const errorMessage = data.error || (data.details ? data.details.join(' ') : 'An unexpected error occurred.');
        const error = new Error(errorMessage);
        error.status = response.status;
        error.details = data.details || null;
        throw error;
      }

      return data;
    } catch (err) {
      console.error(`[API Error] ${endpoint}:`, err);
      throw err;
    }
  },

  // Authentication
  async checkAuth() {
    try {
      const data = await this.request('/auth/me');
      return data;
    } catch {
      return { authenticated: false, user: null };
    }
  },

  async login(username, password) {
    return this.request('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ username, password })
    });
  },

  async logout() {
    try {
      await this.request('/auth/logout', { method: 'POST' });
    } finally {
      window.location.href = '/login.html';
    }
  },

  // Health
  async getHealth() {
    return this.request('/health');
  },

  // Dashboard
  async getDashboardSummary() {
    return this.request('/dashboard/summary');
  },

  async getDashboardEnergy() {
    return this.request('/dashboard/energy');
  },

  async getDashboardMaintenance() {
    return this.request('/dashboard/maintenance');
  },

  // Substations
  async getSubstations() {
    return this.request('/substations');
  },
  async getSubstation(id) {
    return this.request(`/substations/${encodeURIComponent(id)}`);
  },
  async createSubstation(payload) {
    return this.request('/substations', {
      method: 'POST',
      body: JSON.stringify(payload)
    });
  },
  async updateSubstation(id, payload) {
    return this.request(`/substations/${encodeURIComponent(id)}`, {
      method: 'PUT',
      body: JSON.stringify(payload)
    });
  },
  async deleteSubstation(id) {
    return this.request(`/substations/${encodeURIComponent(id)}`, {
      method: 'DELETE'
    });
  },

  // Solar Arrays
  async getArrays() {
    return this.request('/arrays');
  },
  async getArray(id) {
    return this.request(`/arrays/${encodeURIComponent(id)}`);
  },
  async createArray(payload) {
    return this.request('/arrays', {
      method: 'POST',
      body: JSON.stringify(payload)
    });
  },
  async updateArray(id, payload) {
    return this.request(`/arrays/${encodeURIComponent(id)}`, {
      method: 'PUT',
      body: JSON.stringify(payload)
    });
  },
  async deleteArray(id) {
    return this.request(`/arrays/${encodeURIComponent(id)}`, {
      method: 'DELETE'
    });
  },

  // Power Grid Feeds
  async getFeeds() {
    return this.request('/feeds');
  },
  async getFeed(id) {
    return this.request(`/feeds/${encodeURIComponent(id)}`);
  },
  async createFeed(payload) {
    return this.request('/feeds', {
      method: 'POST',
      body: JSON.stringify(payload)
    });
  },
  async updateFeed(id, payload) {
    return this.request(`/feeds/${encodeURIComponent(id)}`, {
      method: 'PUT',
      body: JSON.stringify(payload)
    });
  },
  async deleteFeed(id) {
    return this.request(`/feeds/${encodeURIComponent(id)}`, {
      method: 'DELETE'
    });
  },

  // Solar Panels
  async getPanels() {
    return this.request('/panels');
  },
  async getPanel(id) {
    return this.request(`/panels/${encodeURIComponent(id)}`);
  },
  async createPanel(payload) {
    return this.request('/panels', {
      method: 'POST',
      body: JSON.stringify(payload)
    });
  },
  async updatePanel(id, payload) {
    return this.request(`/panels/${encodeURIComponent(id)}`, {
      method: 'PUT',
      body: JSON.stringify(payload)
    });
  },
  async deletePanel(id) {
    return this.request(`/panels/${encodeURIComponent(id)}`, {
      method: 'DELETE'
    });
  },

  // Inverters
  async getInverters() {
    return this.request('/inverters');
  },
  async getInverter(id) {
    return this.request(`/inverters/${encodeURIComponent(id)}`);
  },
  async createInverter(payload) {
    return this.request('/inverters', {
      method: 'POST',
      body: JSON.stringify(payload)
    });
  },
  async updateInverter(id, payload) {
    return this.request(`/inverters/${encodeURIComponent(id)}`, {
      method: 'PUT',
      body: JSON.stringify(payload)
    });
  },
  async deleteInverter(id) {
    return this.request(`/inverters/${encodeURIComponent(id)}`, {
      method: 'DELETE'
    });
  },

  // Maintenance Records
  async getMaintenance() {
    return this.request('/maintenance');
  },
  async getMaintenanceRecord(id) {
    return this.request(`/maintenance/${encodeURIComponent(id)}`);
  },
  async createMaintenanceRecord(payload) {
    return this.request('/maintenance', {
      method: 'POST',
      body: JSON.stringify(payload)
    });
  },
  async updateMaintenanceRecord(id, payload) {
    return this.request(`/maintenance/${encodeURIComponent(id)}`, {
      method: 'PUT',
      body: JSON.stringify(payload)
    });
  },
  async deleteMaintenanceRecord(id) {
    return this.request(`/maintenance/${encodeURIComponent(id)}`, {
      method: 'DELETE'
    });
  },

  // Energy Readings
  async getEnergy() {
    return this.request('/energy');
  },
  async getEnergyReading(id) {
    return this.request(`/energy/${encodeURIComponent(id)}`);
  },
  async createEnergyReading(payload) {
    return this.request('/energy', {
      method: 'POST',
      body: JSON.stringify(payload)
    });
  },
  async updateEnergyReading(id, payload) {
    return this.request(`/energy/${encodeURIComponent(id)}`, {
      method: 'PUT',
      body: JSON.stringify(payload)
    });
  },
  async deleteEnergyReading(id) {
    return this.request(`/energy/${encodeURIComponent(id)}`, {
      method: 'DELETE'
    });
  }
};
