// Asset Management System - Main Application

class AssetManagementSystem {
    constructor() {
        this.users = [];
        this.assets = [];
        this.transactions = [];
        this.logs = [];
        this.currentUser = JSON.parse(localStorage.getItem('currentUser') || 'null');
        this.apiBase = 'http://localhost:3000/api';

        this.init();
    }

    init() {
        this.setupEventListeners();
        this.checkAuthStatus();
        this.restrictOfficerAccess();
        this.loadDashboardData();
        this.loadUsersForSearch(); // Load users for AD search functionality
    }

    setupEventListeners() {
        // Global event listeners
        this.handleNavigation();
        this.setupFormSubmissions();
        document.addEventListener('DOMContentLoaded', () => {
            // Additional setup if needed
        });
    }

    handleNavigation() {
        const currentPage = window.location.pathname.split('/').pop() || 'index.html';
        const navLinks = document.querySelectorAll('.nav-link');

        navLinks.forEach(link => {
            link.classList.remove('active');
            if (link.getAttribute('href') === currentPage) {
                link.classList.add('active');
            }
        });
    }

    setupFormSubmissions() {
        // Login form
        const loginForm = document.getElementById('loginForm');
        if (loginForm) {
            loginForm.addEventListener('submit', (e) => this.handleLogin(e));
        }

        // Change Password form
        const changePasswordForm = document.getElementById('changePasswordForm');
        if (changePasswordForm) {
            changePasswordForm.addEventListener('submit', (e) => this.handleChangePassword(e));
        }

        // Asset scan form
        const scanForm = document.getElementById('scanForm');
        if (scanForm) {
            scanForm.addEventListener('submit', (e) => this.handleAssetScan(e));
        }

        // Add asset form
        const addAssetForm = document.getElementById('addAssetForm');
        if (addAssetForm) {
            addAssetForm.addEventListener('submit', (e) => this.handleAddAsset(e));
        }

        // Issue Asset form
        const issueAssetForm = document.getElementById('issueAssetForm');
        if (issueAssetForm) {
            issueAssetForm.addEventListener('submit', (e) => this.handleIssueAsset(e));
        }

        // Loan Asset form
        const loanAssetForm = document.getElementById('loanAssetForm');
        if (loanAssetForm) {
            loanAssetForm.addEventListener('submit', (e) => this.handleLoanAsset(e));
        }

        // Return Loan form
        const returnAssetForm = document.getElementById('returnAssetForm');
        if (returnAssetForm) {
            returnAssetForm.addEventListener('submit', (e) => this.handleReturnLoan(e));
        }

        // Logout
        const logoutBtn = document.getElementById('logoutBtn');
        if (logoutBtn) {
            logoutBtn.addEventListener('click', () => this.logout());
        }
    }

    // User Management
    ensureSeedUsers() {
        // Since we're using API, seed users should be handled by the backend
        // This method is kept for compatibility but doesn't do localStorage operations
        console.log('User seeding should be handled by the backend API');
    }

    // Load users for AD search
    async loadUsersForSearch() {
        try {
            const response = await fetch(`${this.apiBase}/users`);
            if (response.ok) {
                this.users = await response.json();
                console.log('Users loaded for AD search:', this.users.length);
            } else {
                console.error('Failed to load users for search');
            }
        } catch (error) {
            console.error('Error loading users:', error);
        }
    }

    // Active Directory Search Function
    searchActiveDirectory(query, targetInputId, resultsContainerId) {
        if (!query || query.length < 2) {
            const resultsContainer = document.getElementById(resultsContainerId);
            if (resultsContainer) resultsContainer.innerHTML = '';
            return;
        }

        const searchLower = query.toLowerCase();
        const filtered = this.users.filter(user => {
            const fullName = `${user.firstname || ''} ${user.surname || ''}`.toLowerCase();
            const username = (user.username || '').toLowerCase();
            const email = (user.email || '').toLowerCase();
            return fullName.includes(searchLower) || 
                   username.includes(searchLower) || 
                   email.includes(searchLower);
        });

        const resultsContainer = document.getElementById(resultsContainerId);
        if (!resultsContainer) return;

        if (filtered.length === 0) {
            resultsContainer.innerHTML = '<div class="ad-search-item">No users found</div>';
            return;
        }

        const resultsHTML = filtered.slice(0, 10).map(user => {
            const displayName = `${user.firstname || ''} ${user.surname || ''}`.trim() || user.username;
            const userInfo = user.email ? `${displayName} (${user.email})` : displayName;
            return `<div class="ad-search-item" onclick="app.selectUser('${user.id}', '${displayName}', '${targetInputId}', '${resultsContainerId}')">
                ${userInfo}
            </div>`;
        }).join('');

        resultsContainer.innerHTML = resultsHTML;
    }

    // Select user from AD search results
    selectUser(userId, displayName, targetInputId, resultsContainerId) {
        const targetInput = document.getElementById(targetInputId);
        if (targetInput) {
            targetInput.value = userId;
            // Also update a display field if it exists (for showing name instead of ID)
            const displayField = document.getElementById(targetInputId + '_display');
            if (displayField) {
                displayField.value = displayName;
            }
        }

        const resultsContainer = document.getElementById(resultsContainerId);
        if (resultsContainer) {
            resultsContainer.innerHTML = '';
        }
    }

    // Help Desk Access Control
    canAccessHelpDesk() {
        return this.currentUser !== null && this.currentUser.role !== 'officer';
    }

    canManageUsers() {
        if (!this.currentUser) return false;
        const allowedUsernames = ['tjivikuaM@namwater.com.na', 'shihepoV@namwater.com.na', 'AssetmanagementAD'];
        return allowedUsernames.includes(this.currentUser.username) || this.currentUser.role === 'admin';
    }

    // Restrict officers to scan only
    restrictOfficerAccess() {
        if (this.currentUser && this.currentUser.role === 'officer') {
            const allowedPages = ['scan.html', 'login.html', 'index.html'];
            const currentPage = window.location.pathname.split('/').pop() || 'index.html';
            if (!allowedPages.includes(currentPage)) {
                window.location.href = 'scan.html';
            }
        }
    }

    async handleLogin(e) {
        e.preventDefault();
        const formData = new FormData(e.target);

        const username = formData.get('username');
        const password = formData.get('password');

        try {
            const response = await fetch(`${this.apiBase}/login`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ username, password })
            });

            const user = await response.json();

            if (!response.ok) {
                this.showNotification(user.error || 'Login failed', 'error');
                return;
            }

            // Login successful
            this.currentUser = user;
            localStorage.setItem('currentUser', JSON.stringify(user));
            this.showNotification('Login successful!', 'success');

            // Add log entry
            await this.addLog('login', `User ${user.username} logged in`);

            // Redirect based on role and set welcome message
            setTimeout(() => {
                // Set welcome message with user's name
                const welcomeName = document.getElementById('welcomeName');
                if (welcomeName) {
                    const displayName = user.firstname || user.surname ? `${user.firstname || ''} ${user.surname || ''}`.trim() : user.username;
                    welcomeName.textContent = displayName;
                }

                // Show or hide IT Helpdesk quick action based on role
                const helpdeskQuickAction = document.getElementById('helpdesk-quick-action');
                if (helpdeskQuickAction) {
                    if (user.role !== 'officer') {
                        helpdeskQuickAction.style.display = 'inline-block';
                    } else {
                        helpdeskQuickAction.style.display = 'none';
                    }
                }

                // Show User Management section for all users except officers
                const userManagementSection = document.getElementById('userManagementSection');
                if (userManagementSection) {
                    if (user.role !== 'officer') {
                        userManagementSection.style.display = 'block';
                    } else {
                        userManagementSection.style.display = 'none';
                    }
                }

                if (user.role === 'officer') {
                    window.location.href = 'scan.html';
                } else {
                    window.location.href = 'dashboard_updated.html';
                }
            }, 1000);
        } catch (error) {
            console.error('Login error:', error);
            this.showNotification('Login failed', 'error');
        }
    }

    logout() {
        this.currentUser = null;
        localStorage.removeItem('currentUser');
        this.showNotification('Logged out successfully', 'success');
        setTimeout(() => {
            window.location.href = 'index.html';
        }, 1000);
    }

    // Asset Management
    async handleAddAsset(e) {
        e.preventDefault();
        if (!this.currentUser) {
            this.showNotification('You must be logged in to add assets', 'error');
            return;
        }
        // Only allow Tjivikua or AssetmanagementAD to add assets
        const allowedUsernames = ['tjivikuaM@namwater.com.na', 'AssetmanagementAD'];
        if (!allowedUsernames.includes(this.currentUser.username)) {
            this.showNotification('You do not have permission to add assets', 'error');
            return;
        }

        const formData = new FormData(e.target);

        const assetData = {
            asset_number: this.normalizeAssetNumber(formData.get('assetNumber')),
            type: formData.get('assetType'),
            description: formData.get('description'),
            status: 'available',
            location: formData.get('location'),
            purchase_date: formData.get('orderNumber') || null,  // Using purchase_date field for order number
            serial_number: formData.get('serialNumber') || '',
            module_or_mac: formData.get('moduleOrMac') || '',
            created_by: this.currentUser?.id,
            created_at: new Date().toISOString()
        };

        try {
            const response = await fetch(`${this.apiBase}/assets`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(assetData)
            });

            if (!response.ok) {
                const error = await response.json();
                this.showNotification(error.error || 'Failed to add asset', 'error');
                return;
            }

            this.showNotification('Asset added successfully!', 'success');
            e.target.reset();
            this.loadDashboardData();
        } catch (error) {
            console.error('Error adding asset:', error);
            this.showNotification('Failed to add asset', 'error');
        }
    }

    async handleAssetScan(e) {
        e.preventDefault();
        const formData = new FormData(e.target);

        const assetNumber = this.normalizeAssetNumber(formData.get('assetNumber'));
        const action = formData.get('action');

        try {
            // Fetch assets from API
            const assetsResponse = await fetch(`${this.apiBase}/assets`);
            if (!assetsResponse.ok) {
                this.showNotification('Failed to load assets', 'error');
                return;
            }
            this.assets = await assetsResponse.json();

            // Find asset
            const asset = this.assets.find(a => a.asset_number === assetNumber);
            if (!asset) {
                this.showNotification('Asset not found', 'error');
                return;
            }

            const transaction = {
                asset_id: asset.id,
                asset_number: asset.asset_number,
                action: action,
                user_id: this.currentUser?.id,
                user_name: this.currentUser?.username || 'system',
                timestamp: new Date().toISOString(),
                location: formData.get('location') || 'Main Office',
                meta: { condition: 'Good' }
            };

            // Add transaction via API
            const transactionResponse = await fetch(`${this.apiBase}/transactions`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(transaction)
            });
            if (!transactionResponse.ok) {
                const error = await transactionResponse.json();
                this.showNotification(error.error || 'Failed to record transaction', 'error');
                return;
            }

            // Update asset status based on action
            let newStatus = asset.status;
            let assignedTo = asset.assigned_to;

            if (action === 'in') {
                newStatus = 'available';
                assignedTo = null;
            } else if (action === 'out') {
                newStatus = 'checked_out';
                assignedTo = this.currentUser?.id;
            } else if (action === 'issue') {
                newStatus = 'issued';
                assignedTo = this.currentUser?.id;
            } else if (action === 'loan') {
                newStatus = 'loaned';
                assignedTo = this.currentUser?.id;
            } else if (action === 'return') {
                newStatus = 'available';
                assignedTo = null;
            }

            // Update asset via API
            const updateResponse = await fetch(`${this.apiBase}/assets/${asset.id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ status: newStatus, assigned_to: assignedTo })
            });
            if (!updateResponse.ok) {
                const error = await updateResponse.json();
                this.showNotification(error.error || 'Failed to update asset status', 'error');
                return;
            }

            // Add log entry
            await this.addLog('asset_scan', `Asset ${asset.asset_number} ${action}`);

            let actionMessage = '';
            switch (action) {
                case 'in':
                    actionMessage = 'checked in';
                    break;
                case 'out':
                    actionMessage = 'checked out';
                    break;
                case 'issue':
                    actionMessage = 'issued';
                    break;
                case 'loan':
                    actionMessage = 'loaned';
                    break;
                case 'return':
                    actionMessage = 'returned';
                    break;
            }

            this.showNotification(`Asset ${actionMessage} successfully!`, 'success');
            e.target.reset();
            this.loadDashboardData();
        } catch (error) {
            console.error('Error scanning asset:', error);
            this.showNotification('Failed to scan asset', 'error');
        }
    }

    // Data Management - Now handled by API

    // Entrance logs storage
    getEntranceLogs() {
        return JSON.parse(localStorage.getItem('entranceLogs') || '[]');
    }

    saveEntranceLogs(logs) {
        localStorage.setItem('entranceLogs', JSON.stringify(logs));
    }

    handleEntranceScan(assetNumber, isCompanyPC, officer, checkType, manualData = {}) {
        const logs = this.getEntranceLogs();
        let logEntry = {
            id: 'EN-' + Date.now(),
            assetNumber: assetNumber,
            laptopType: isCompanyPC ? 'company' : 'personal',
            employeeName: '',
            laptopBrand: '',
            laptopModel: '',
            serialNumber: '',
            purpose: '',
            condition: 'good',
            notes: '',
            action: checkType === 'in' ? 'check_in' : 'check_out',
            timestamp: new Date().toISOString(),
            officerName: officer,
            location: 'Main Entrance'
        };
        if (isCompanyPC) {
            const asset = this.assets.find(a => a.asset_number === assetNumber);
            if (!asset) {
                return { success: false, error: 'Asset not found in database.' };
            }
            logEntry.employeeName = asset.issuedTo || asset.assigned_to?.toString() || '';
            logEntry.laptopBrand = asset.type || '';
            logEntry.laptopModel = asset.description || '';
            logEntry.serialNumber = asset.serial_number || '';
            logEntry.purpose = manualData.purpose || '';
            logEntry.condition = asset.condition_status || 'good';
            logEntry.notes = manualData.notes || '';
        } else {
            logEntry.employeeName = manualData.employee || '';
            logEntry.laptopBrand = manualData.laptopBrand || '';
            logEntry.laptopModel = manualData.laptopModel || '';
            logEntry.serialNumber = manualData.serialNumber || '';
            logEntry.purpose = manualData.purpose || '';
            logEntry.condition = manualData.condition || 'good';
            logEntry.notes = manualData.notes || '';
        }
        logs.push(logEntry);
        this.saveEntranceLogs(logs);
        return { success: true, log: logEntry };
    }

    getEntranceLogsByPeriod(period = 'daily') {
        const logs = this.getEntranceLogs();
        const now = new Date();
        let start;
        if (period === 'daily') {
            start = new Date(now.getFullYear(), now.getMonth(), now.getDate());
        } else if (period === 'weekly') {
            // Calculate start of week (Sunday)
            const startOfWeek = new Date(now);
            const dayOfWeek = Number(now.getDay());
            const currentDate = Number(now.getDate());
            startOfWeek.setDate(currentDate - dayOfWeek);
            startOfWeek.setHours(0, 0, 0, 0);
            start = startOfWeek;
        } else if (period === 'monthly') {
            start = new Date(now.getFullYear(), now.getMonth(), 1);
        } else if (period === 'yearly') {
            start = new Date(now.getFullYear(), 0, 1);
        } else {
            return logs;
        }
        return logs.filter(log => new Date(log.timestamp) >= start);
    }

    // Dashboard
    async loadDashboardData() {
        if (!this.currentUser) return;

        const dashboard = document.getElementById('dashboard');
        if (!dashboard) return;

        // Show UI elements first, regardless of API status
        this.showDashboardUI();

        try {
            // Load data from API
            const [assetsResponse, transactionsResponse, statsResponse, ticketsResponse] = await Promise.all([
                fetch(`${this.apiBase}/assets`),
                fetch(`${this.apiBase}/transactions/recent?limit=10`),
                fetch(`${this.apiBase}/reports/dashboard-stats`),
                fetch(`${this.apiBase}/helpdesk/tickets`)
            ]);

            this.assets = await assetsResponse.json();
            this.transactions = await transactionsResponse.json();
            const stats = await statsResponse.json();
            const tickets = await ticketsResponse.json();

            this.updateDashboardStats(stats);
            this.loadRecentTransactions();
            this.loadAssetList();
            this.loadDashboardNotifications(tickets);

            // Update welcome message with user name
            const welcomeName = document.getElementById('welcomeName');
            if (welcomeName) {
                const displayName = this.currentUser.firstname || this.currentUser.surname ? `${this.currentUser.firstname || ''} ${this.currentUser.surname || ''}`.trim() : this.currentUser.username;
                welcomeName.textContent = displayName;
            }
        } catch (error) {
            console.error('Error loading dashboard data:', error);
            this.showNotification('Failed to load dashboard data', 'error');
        }
    }

    showDashboardUI() {
        // Show IT Help Desk quick action for all users except officers
        const helpdeskQuickAction = document.getElementById('helpdesk-quick-action');
        if (helpdeskQuickAction) {
            if (this.currentUser.role !== 'officer') {
                helpdeskQuickAction.style.display = 'inline-block';
            } else {
                helpdeskQuickAction.style.display = 'none';
            }
        }

        // Show User Management for all users except officers
        const userManagementLink = document.querySelector('a[href="user-management.html"]');
        if (userManagementLink) {
            if (this.currentUser.role !== 'officer') {
                userManagementLink.style.display = 'inline-block';
            } else {
                userManagementLink.style.display = 'none';
            }
        }

        // Show Add User button for all users except officers
        const addUserBtn = document.getElementById('addUserBtn');
        if (addUserBtn) {
            if (this.currentUser.role !== 'officer') {
                addUserBtn.style.display = 'inline-block';
            } else {
                addUserBtn.style.display = 'none';
            }
        }

        // Show User Management section for all users except officers
        const userManagementSection = document.getElementById('userManagementSection');
        if (userManagementSection) {
            if (this.currentUser.role !== 'officer') {
                userManagementSection.style.display = 'block';
            } else {
                userManagementSection.style.display = 'none';
            }
        }
    }

    getDashboardStats() {
        const totalAssets = this.assets.length;
        const availableAssets = this.assets.filter(a => a.status === 'available').length;
        const checkedOutAssets = this.assets.filter(a => a.status === 'checked_out').length;
        const totalTransactions = this.transactions.length;
        const todayTransactions = this.transactions.filter(t => {
            const today = new Date().toDateString();
            return new Date(t.timestamp).toDateString() === today;
        }).length;

        return {
            totalAssets,
            availableAssets,
            checkedOutAssets,
            totalTransactions,
            todayTransactions
        };
    }

    updateDashboardStats(stats) {
        const statsContainer = document.getElementById('dashboardStats');
        if (!statsContainer) return;

        statsContainer.innerHTML = `
            <div class="dashboard-card">
                <h3>Total Assets</h3>
                <p class="stat-number">${stats.totalAssets}</p>
            </div>
            <div class="dashboard-card">
                <h3>Available Assets</h3>
                <p class="stat-number">${stats.availableAssets}</p>
            </div>
            <div class="dashboard-card">
                <h3>Checked Out</h3>
                <p class="stat-number">${stats.checkedOutAssets}</p>
            </div>
            <div class="dashboard-card">
                <h3>Today's Transactions</h3>
                <p class="stat-number">${stats.todayTransactions}</p>
            </div>
        `;
    }

    loadRecentTransactions() {
        const container = document.getElementById('recentTransactions');
        if (!container) return;

        const recentTransactions = this.transactions
            .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
            .slice(0, 10);

        if (recentTransactions.length === 0) {
            container.innerHTML = '<p>No transactions found</p>';
            return;
        }

        const tableHTML = `
            <table>
                <thead>
                    <tr>
                        <th>Asset</th>
                        <th>Action</th>
                        <th>User</th>
                        <th>Location</th>
                        <th>Condition</th>
                        <th>Date</th>
                    </tr>
                </thead>
                <tbody>
                    ${recentTransactions.map(t => `
                        <tr>
                            <td>${t.assetNumber}</td>
                            <td><span class="badge ${t.action === 'in' ? 'success' : 'warning'}">${t.action.toUpperCase()}</span></td>
                            <td>${t.userName}</td>
                            <td>${t.location || 'Main Office'}</td>
                            <td>${t.meta?.condition || 'Good'}</td>
                            <td>${new Date(t.timestamp).toLocaleDateString()}</td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>
        `;

        container.innerHTML = tableHTML;
    }

    loadAssetList() {
        const container = document.getElementById('assetList');
        if (!container) return;

        if (this.assets.length === 0) {
            container.innerHTML = '<p>No assets found</p>';
            return;
        }

        const tableHTML = `
            <table>
                <thead>
                    <tr>
                        <th>Asset Number</th>
                        <th>Type</th>
                        <th>Brand</th>
                        <th>Model</th>
                        <th>Serial Number</th>
                        <th>Status</th>
                        <th>Location</th>
                        <th>Condition</th>
                        <th>Actions</th>
                    </tr>
                </thead>
                <tbody>
                    ${this.assets.map(asset => `
                        <tr>
                            <td>${asset.asset_number || asset.assetNumber}</td>
                            <td>${asset.type}</td>
                            <td>${asset.brand || 'N/A'}</td>
                            <td>${asset.model || asset.description || 'N/A'}</td>
                            <td>${asset.serial_number || 'N/A'}</td>
                            <td><span class="badge ${asset.status === 'available' ? 'success' : 'warning'}">${asset.status}</span></td>
                            <td>${asset.location}</td>
                            <td>${asset.condition_status || 'Good'}</td>
                            <td>
                                <button class="btn btn-primary btn-sm" onclick="app.scanAsset('${asset.asset_number || asset.assetNumber}')">Scan</button>
                            </td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>
        `;

        container.innerHTML = tableHTML;
    }

    loadDashboardNotifications(tickets) {
        const container = document.getElementById('dashboardNotifications');
        if (!container) return;

        const notifications = [];

        // Add IT helpdesk tickets as notifications for allowed users
        if (tickets && Array.isArray(tickets)) {
            tickets.forEach(ticket => {
                notifications.push({
                    type: ticket.priority === 'high' ? 'error' : ticket.priority === 'medium' ? 'warning' : 'info',
                    message: `Helpdesk Ticket #${ticket.ticket_number}: ${ticket.subject}`,
                    ticketId: ticket.id
                });
            });
        }

        // Check for overdue loans
        const now = new Date();
        this.transactions.forEach(transaction => {
            if (transaction.action === 'loaned' && transaction.meta?.until) {
                const dueDate = new Date(transaction.meta.until);
                if (dueDate < now) {
                    notifications.push({
                        type: 'warning',
                        message: `Asset ${transaction.assetNumber} is overdue for return (due: ${dueDate.toLocaleDateString()})`,
                        assetNumber: transaction.assetNumber
                    });
                }
            }
        });

        // Check for assets that have been checked out for more than 7 days
        this.assets.forEach(asset => {
            if (asset.status === 'checked_out' || asset.status === 'issued' || asset.status === 'loaned') {
                const lastTransaction = this.transactions
                    .filter(t => t.assetNumber === asset.asset_number)
                    .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())[0];

                if (lastTransaction) {
                    const daysSince = Math.floor((now - new Date(lastTransaction.timestamp)) / (1000 * 60 * 60 * 24));
                    if (daysSince > 7) {
                        notifications.push({
                            type: 'info',
                            message: `Asset ${asset.asset_number} has been ${asset.status} for ${daysSince} days`,
                            assetNumber: asset.asset_number
                        });
                    }
                }
            }
        });

        // Check for low asset availability
        const availableCount = this.assets.filter(a => a.status === 'available').length;
        const totalCount = this.assets.length;
        const availabilityRate = totalCount > 0 ? (availableCount / totalCount) * 100 : 0;
        if (availabilityRate < 20) {
            notifications.push({
                type: 'warning',
                message: `Low asset availability: Only ${availableCount} out of ${totalCount} assets are available (${availabilityRate.toFixed(1)}%)`
            });
        }

        if (notifications.length === 0) {
            container.innerHTML = '<p class="no-notifications">No notifications at this time</p>';
            return;
        }

        const notificationsHTML = notifications.map(notification => `
            <div class="notification-item ${notification.type}">
                <span class="notification-icon">${notification.type === 'warning' ? '⚠️' : 'ℹ️'}</span>
                <span class="notification-message">${notification.message}</span>
                ${notification.assetNumber ? `<button class="btn btn-sm" onclick="app.scanAsset('${notification.assetNumber}')">View Asset</button>` : ''}
            </div>
        `).join('');

        container.innerHTML = notificationsHTML;
    }

    // Utility functions
    hashPassword(password) {
        // Simple hash for demo purposes
        return btoa(password);
    }

    normalizeAssetNumber(raw) {
        if (!raw) return '';
        const trimmed = String(raw).trim();
        return trimmed.startsWith('NWC') ? trimmed : `NWC${trimmed}`;
    }

    showNotification(message, type = 'info') {
        const notification = document.createElement('div');
        notification.className = `notification ${type}`;
        notification.textContent = message;

        document.body.appendChild(notification);

        setTimeout(() => {
            notification.remove();
        }, 5000);
    }

    checkAuthStatus() {
        const dashboard = document.getElementById('dashboard');
        if (this.currentUser) {
            // User is logged in
            const loginLink = document.querySelector('a[href="login.html"]');
            if (loginLink) loginLink.style.display = 'none';
            // Hide register links anywhere
            document.querySelectorAll('a[href="register.html"]').forEach(a => a.style.display = 'none');
            if (dashboard) dashboard.style.display = 'block';
        } else {
            // User is not logged in
            const dashboardLink = document.querySelector('a[href="dashboard_updated.html"]');
            if (dashboardLink) dashboardLink.style.display = 'none';
            if (dashboard) dashboard.style.display = 'none';
        }
    }

    scanAsset(assetNumber) {
        // Pre-fill scan form
        const assetNumberInput = document.getElementById('assetNumber');
        if (assetNumberInput) {
            assetNumberInput.value = assetNumber;
        }

        // Navigate to scan page
        window.location.href = 'scan.html';
    }

    // Change password
    async handleChangePassword(e) {
        e.preventDefault();
        if (!this.currentUser) return;
        const formData = new FormData(e.target);
        const currentPassword = this.hashPassword(formData.get('currentPassword'));
        const newPassword = formData.get('newPassword');
        const confirmPassword = formData.get('confirmPassword');

        if (this.currentUser.password !== currentPassword) {
            this.showNotification('Current password is incorrect', 'error');
            return;
        }
        if (!newPassword || newPassword !== confirmPassword) {
            this.showNotification('New passwords do not match', 'error');
            return;
        }

        try {
            // Update password via API
            const response = await fetch(`${this.apiBase}/users/${this.currentUser.id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ password: this.hashPassword(newPassword) })
            });

            if (!response.ok) {
                const error = await response.json();
                this.showNotification(error.error || 'Failed to change password', 'error');
                return;
            }

            // Update current user in storage
            this.currentUser.password = this.hashPassword(newPassword);
            localStorage.setItem('currentUser', JSON.stringify(this.currentUser));
            await this.addLog('password_change', `User ${this.currentUser.username} changed password`);
            this.showNotification('Password changed successfully', 'success');
            e.target.reset();
        } catch (error) {
            console.error('Error changing password:', error);
            this.showNotification('Failed to change password', 'error');
        }
    }

    // Issue asset to user
    async handleIssueAsset(e) {
        e.preventDefault();
        const formData = new FormData(e.target);
        const assetNumberRaw = formData.get('assetNumber');
        const assetNumber = this.normalizeAssetNumber(assetNumberRaw);
        const issuedTo = formData.get('issuedTo');
        const issuedBy = this.currentUser?.username || 'system';
        const location = formData.get('location');
        const condition = formData.get('condition');
        const reason = formData.get('reason');
        const issuedAt = formData.get('issuedAt') || new Date().toISOString();

        try {
            // Fetch assets from API
            const assetsResponse = await fetch(`${this.apiBase}/assets`);
            if (!assetsResponse.ok) {
                this.showNotification('Failed to load assets', 'error');
                return;
            }
            this.assets = await assetsResponse.json();

            // Find asset
            const asset = this.assets.find(a => a.asset_number === assetNumber);
            if (!asset) {
                this.showNotification('Asset not found', 'error');
                return;
            }

            // Update asset via API
            const updateResponse = await fetch(`${this.apiBase}/assets/${asset.id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ status: 'issued', assigned_to: Number(issuedTo) || issuedTo || null })
            });
            if (!updateResponse.ok) {
                const error = await updateResponse.json();
                this.showNotification(error.error || 'Failed to update asset', 'error');
                return;
            }

            // Create transaction via API
            const transaction = {
                asset_id: asset.id,
                asset_number: asset.asset_number,
                action: 'issued',
                user_id: this.currentUser?.id,
                user_name: issuedBy,
                timestamp: issuedAt,
                location,
                meta: { condition, reason, issuedTo }
            };

            const transactionResponse = await fetch(`${this.apiBase}/transactions`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(transaction)
            });
            if (!transactionResponse.ok) {
                const error = await transactionResponse.json();
                this.showNotification(error.error || 'Failed to record transaction', 'error');
                return;
            }

            await this.addLog('asset_issue', `Asset ${asset.asset_number} issued to ${issuedTo}`);
            this.showNotification('Asset issued successfully', 'success');
            e.target.reset();
            this.loadDashboardData();
        } catch (error) {
            console.error('Error issuing asset:', error);
            this.showNotification('Failed to issue asset', 'error');
        }
    }

    // Loan / Borrow asset
    async handleLoanAsset(e) {
        e.preventDefault();
        const formData = new FormData(e.target);
        const assetNumber = this.normalizeAssetNumber(formData.get('assetNumber'));
        const deviceName = formData.get('deviceName');
        const serialNumber = formData.get('serialNumber');
        const location = formData.get('location');
        const condition = formData.get('condition');
        const issuedTo = formData.get('issuedTo');
        const issuedBy = this.currentUser?.username || 'system';
        const reason = formData.get('reason');
        const issuedAt = formData.get('issuedAt') || new Date().toISOString();
        const until = formData.get('until');

        try {
            // Fetch assets from API
            const assetsResponse = await fetch(`${this.apiBase}/assets`);
            if (!assetsResponse.ok) {
                this.showNotification('Failed to load assets', 'error');
                return;
            }
            this.assets = await assetsResponse.json();

            // Find asset
            const asset = this.assets.find(a => a.asset_number === assetNumber);
            if (!asset) {
                this.showNotification('Asset not found', 'error');
                return;
            }

            // Update asset via API
            const updateResponse = await fetch(`${this.apiBase}/assets/${asset.id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ status: 'loaned', assigned_to: Number(issuedTo) || issuedTo || null })
            });
            if (!updateResponse.ok) {
                const error = await updateResponse.json();
                this.showNotification(error.error || 'Failed to update asset', 'error');
                return;
            }

            // Create transaction via API
            const transaction = {
                asset_id: asset.id,
                asset_number: asset.asset_number,
                action: 'loaned',
                user_id: this.currentUser?.id,
                user_name: issuedBy,
                timestamp: issuedAt,
                location,
                meta: { deviceName, serialNumber, condition, issuedTo, reason, until }
            };

            const transactionResponse = await fetch(`${this.apiBase}/transactions`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(transaction)
            });
            if (!transactionResponse.ok) {
                const error = await transactionResponse.json();
                this.showNotification(error.error || 'Failed to record transaction', 'error');
                return;
            }

            await this.addLog('asset_loan', `Asset ${asset.asset_number} loaned to ${issuedTo}`);
            this.showNotification('Asset loaned successfully', 'success');
            e.target.reset();
            this.loadDashboardData();
        } catch (error) {
            console.error('Error loaning asset:', error);
            this.showNotification('Failed to loan asset', 'error');
        }
    }

    // Return loaned/borrowed asset
    async handleReturnLoan(e) {
        e.preventDefault();
        const formData = new FormData(e.target);
        const assetNumber = this.normalizeAssetNumber(formData.get('assetNumber'));
        const returnedAt = formData.get('returnedAt') || new Date().toISOString();
        const condition = formData.get('returnCondition');

        try {
            // Fetch assets from API
            const assetsResponse = await fetch(`${this.apiBase}/assets`);
            if (!assetsResponse.ok) {
                this.showNotification('Failed to load assets', 'error');
                return;
            }
            this.assets = await assetsResponse.json();

            // Find asset
            const asset = this.assets.find(a => a.asset_number === assetNumber);
            if (!asset) {
                this.showNotification('Asset not found', 'error');
                return;
            }

            // Update asset via API
            const updateResponse = await fetch(`${this.apiBase}/assets/${asset.id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ status: 'available', assigned_to: null })
            });
            if (!updateResponse.ok) {
                const error = await updateResponse.json();
                this.showNotification(error.error || 'Failed to update asset', 'error');
                return;
            }

            // Create transaction via API
            const transaction = {
                asset_id: asset.id,
                asset_number: asset.asset_number,
                action: 'returned',
                user_id: this.currentUser?.id,
                user_name: this.currentUser?.username || 'system',
                timestamp: returnedAt,
                location: asset.location,
                meta: { condition }
            };

            const transactionResponse = await fetch(`${this.apiBase}/transactions`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(transaction)
            });
            if (!transactionResponse.ok) {
                const error = await transactionResponse.json();
                this.showNotification(error.error || 'Failed to record transaction', 'error');
                return;
            }

            await this.addLog('asset_return', `Asset ${asset.asset_number} returned`);
            this.showNotification('Asset returned successfully', 'success');
            e.target.reset();
            this.loadDashboardData();
        } catch (error) {
            console.error('Error returning asset:', error);
            this.showNotification('Failed to return asset', 'error');
        }
    }

    // User Management Functions
    showAddUserForm() {
        const content = document.getElementById('userManagementContent');
        if (!content) return;

        content.innerHTML = `
            <form id="addUserForm" class="grid-auto-fit">
                <div class="form-group">
                    <label for="newUsername">Username</label>
                    <input type="text" id="newUsername" name="username" required>
                </div>
                <div class="form-group">
                    <label for="newFirstname">First Name</label>
                    <input type="text" id="newFirstname" name="firstname" required>
                </div>
                <div class="form-group">
                    <label for="newSurname">Surname</label>
                    <input type="text" id="newSurname" name="surname" required>
                </div>
                <div class="form-group">
                    <label for="newEmail">Email</label>
                    <input type="email" id="newEmail" name="email" required>
                </div>
                <div class="form-group">
                    <label for="newPassword">Password</label>
                    <input type="password" id="newPassword" name="password" required>
                </div>
                <div class="form-group">
                    <label for="newRole">Role</label>
                    <select id="newRole" name="role" required>
                        <option value="user">User</option>
                        <option value="officer">Officer</option>
                        <option value="admin">Admin</option>
                    </select>
                </div>
                <div class="form-group">
                    <button type="submit" class="btn btn-primary">Add User</button>
                    <button type="button" class="btn btn-secondary" onclick="app.loadUserList()">Cancel</button>
                </div>
            </form>
        `;

        // Add event listener for the form
        const form = document.getElementById('addUserForm');
        if (form) {
            form.addEventListener('submit', (e) => this.handleAddUser(e));
        }
    }

    async handleAddUser(e) {
        e.preventDefault();
        const formData = new FormData(e.target);

        const userData = {
            username: formData.get('username'),
            firstname: formData.get('firstname'),
            surname: formData.get('surname'),
            email: formData.get('email'),
            password: formData.get('password'),
            role: formData.get('role') || 'user'
        };

        try {
            const response = await fetch(`${this.apiBase}/users`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(userData)
            });

            if (!response.ok) {
                const error = await response.json();
                this.showNotification(error.error || 'Failed to add user', 'error');
                return;
            }

            this.showNotification('User added successfully!', 'success');
            e.target.reset();
            this.loadUserList();
        } catch (error) {
            console.error('Error adding user:', error);
            this.showNotification('Failed to add user', 'error');
        }
    }

    async loadUserList() {
        const content = document.getElementById('userManagementContent');
        if (!content) return;

        try {
            const response = await fetch(`${this.apiBase}/users`);
            if (!response.ok) {
                this.showNotification('Failed to load users', 'error');
                return;
            }

            const users = await response.json();

            if (users.length === 0) {
                content.innerHTML = '<p>No users found</p>';
                return;
            }

            const tableHTML = `
                <table>
                    <thead>
                        <tr>
                            <th>Username</th>
                            <th>Name</th>
                            <th>Email</th>
                            <th>Role</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${users.map(user => `
                            <tr>
                                <td>${user.username}</td>
                                <td>${user.firstname || ''} ${user.surname || ''}</td>
                                <td>${user.email}</td>
                                <td><span class="badge ${user.role === 'admin' ? 'success' : 'warning'}">${user.role}</span></td>
                                <td>
                                    <button class="btn btn-sm btn-primary" onclick="app.editUser(${user.id})">Edit</button>
                                    <button class="btn btn-sm btn-danger" onclick="app.deleteUser(${user.id})">Delete</button>
                                </td>
                            </tr>
                        `).join('')}
                    </tbody>
                </table>
            `;

            content.innerHTML = tableHTML;
        } catch (error) {
            console.error('Error loading users:', error);
            this.showNotification('Failed to load users', 'error');
        }
    }

    async editUser(userId) {
        // For now, just show a notification that edit functionality is not implemented
        this.showNotification('Edit user functionality coming soon', 'info');
    }

    async deleteUser(userId) {
        if (!confirm('Are you sure you want to delete this user?')) {
            return;
        }

        try {
            const response = await fetch(`${this.apiBase}/users/${userId}`, {
                method: 'DELETE'
            });

            if (!response.ok) {
                const error = await response.json();
                this.showNotification(error.error || 'Failed to delete user', 'error');
                return;
            }

            this.showNotification('User deleted successfully', 'success');
            this.loadUserList();
        } catch (error) {
            console.error('Error deleting user:', error);
            this.showNotification('Failed to delete user', 'error');
        }
    }

    // Logs
    async addLog(action, message) {
        const logEntry = {
            action,
            message,
            user: this.currentUser?.username || 'system',
            user_id: this.currentUser?.id,
            timestamp: new Date().toISOString(),
            ip_address: '', // Could be populated from client-side
            user_agent: navigator.userAgent
        };

        try {
            // Add log entry via API
            const response = await fetch(`${this.apiBase}/logs`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(logEntry)
            });

            if (!response.ok) {
                console.error('Failed to add log entry:', await response.json());
            }
        } catch (error) {
            console.error('Error adding log:', error);
        }
    }
}

// Global app instance
window.app = new AssetManagementSystem();
