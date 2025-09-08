// Asset Management System - Main Application

class AssetManagementSystem {
    constructor() {
        this.users = [];
        this.assets = [];
        this.transactions = [];
        this.logs = [];
        this.currentUser = JSON.parse(localStorage.getItem('currentUser')) || null;

        this.init();
    }

    init() {
        this.setupEventListeners();
        this.checkAuthStatus();
        this.loadDashboardData();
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
        const hasSeedFlag = localStorage.getItem('seededDefaultUsers');
        if (this.users.length === 0 || !hasSeedFlag) {
            const defaultUsers = [
                {
                    id: 1,
                    username: 'louwS@namwater.com.na',
                    password: this.hashPassword('ICT12345678'),
                    firstname: 'Shadie',
                    surname: 'Louw',
                    email: 'louwS@namwater.com.na',
                    role: 'admin',
                    createdAt: new Date().toISOString()
                },
                {
                    id: 2,
                    username: 'tjivikuaM@namwater.com.na',
                    password: this.hashPassword('ICT87654321'),
                    firstname: 'Tjivikua',
                    surname: 'Mc-Claude',
                    email: 'tjivikuaM@namwater.com.na',
                    role: 'admin',
                    createdAt: new Date().toISOString()
                },
                {
                    id: 3,
                    username: 'AssetmanagementAD',
                    password: this.hashPassword('NamwaterassetM@654321'),
                    firstname: 'Asset',
                    surname: 'Management',
                    email: 'assetmanagement@namwater.com.na',
                    role: 'admin',
                    createdAt: new Date().toISOString()
                },
                {
                    id: 4,
                    username: 'shihepoV@namwater.com.na',
                    password: this.hashPassword('ICT87654321'),
                    firstname: 'Veronika',
                    surname: 'Shihepo',
                    email: 'shihepoV@namwater.com.na',
                    role: 'admin',
                    createdAt: new Date().toISOString()
                }
            ];

            // Preserve any existing users that match allowed usernames, otherwise reset to defaults
            const allowedUsernames = new Set(defaultUsers.map(u => u.username));
            const existingAllowed = this.users.filter(u => allowedUsernames.has(u.username));
            if (existingAllowed.length > 0) {
                // Merge: keep existing passwords but ensure names/emails/roles exist
                const merged = defaultUsers.map(def => {
                    const existing = existingAllowed.find(u => u.username === def.username);
                    return existing ? { ...def, ...existing } : def;
                });
                this.users = merged;
            } else {
                this.users = defaultUsers;
            }
            this.saveUsers();
            localStorage.setItem('seededDefaultUsers', 'true');
        }

        // Add default officers
        const officers = [
            {
                id: 1001,
                username: 'officer1@namwater.com.na',
                password: this.hashPassword('Officer@ICT54321'),
                role: 'officer',
                name: 'Entrance Officer 1'
            },
            {
                id: 1002,
                username: 'officer2@namwater.com.na',
                password: this.hashPassword('Officer@ICT01234'),
                role: 'officer',
                name: 'Entrance Officer 2'
            }
        ];
        officers.forEach(officer => {
            if (!this.users.find(u => u.username === officer.username)) {
                this.users.push(officer);
            }
        });
        this.saveUsers();
    }

    // Help Desk Access Control
    canAccessHelpDesk() {
        return this.currentUser && this.currentUser.username === 'louwS@namwater.com.na';
    }

    async handleLogin(e) {
        e.preventDefault();
        const formData = new FormData(e.target);

        const username = formData.get('username');
        const password = formData.get('password');

        try {
            const response = await fetch('/api/login', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ username, password })
            });

            if (response.ok) {
                const user = await response.json();
                this.currentUser = user;
                localStorage.setItem('currentUser', JSON.stringify(user));
                this.showNotification('Login successful!', 'success');
                this.addLog('login', `User ${user.username} logged in`);
                setTimeout(() => {
                    window.location.href = 'dashboard.html';
                }, 1000);
            } else {
                this.showNotification('Invalid username or password', 'error');
            }
        } catch (error) {
            console.error('Login error:', error);
            this.showNotification('Login failed. Please try again.', 'error');
        }

        // After successful login:
        if (this.currentUser &&
            (this.currentUser.username === 'officer1@namwater.com.na' ||
             this.currentUser.username === 'officer2@namwater.com.na')) {
            window.location.href = 'scan.html';
            return;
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
            purchase_date: formData.get('purchaseDate'),
            serial_number: formData.get('serialNumber') || '',
            module_or_mac: formData.get('moduleOrMac') || '',
            created_by: this.currentUser?.id
        };

        try {
            const response = await fetch('/api/assets', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(assetData)
            });

            if (response.ok) {
                const newAsset = await response.json();
                this.showNotification('Asset added successfully!', 'success');
                e.target.reset();
                this.loadDashboardData();
            } else {
                const error = await response.json();
                this.showNotification(`Failed to add asset: ${error.error}`, 'error');
            }
        } catch (error) {
            console.error('Add asset error:', error);
            this.showNotification('Failed to add asset. Please try again.', 'error');
        }
    }

    async handleAssetScan(e) {
        e.preventDefault();
        const formData = new FormData(e.target);

        const assetNumber = this.normalizeAssetNumber(formData.get('assetNumber'));
        const action = formData.get('action');

        try {
            // First, fetch the asset from the database
            const assetResponse = await fetch(`/api/assets/search/${assetNumber}`);
            if (!assetResponse.ok) {
                this.showNotification('Asset not found', 'error');
                return;
            }
            const asset = await assetResponse.json();

            const transaction = {
                assetId: asset.id,
                assetNumber: asset.asset_number,
                action: action,
                userId: this.currentUser?.id,
                userName: this.currentUser?.username,
                timestamp: new Date().toISOString(),
                location: formData.get('location') || 'Main Office'
            };

            // Create transaction in database
            const transactionResponse = await fetch('/api/transactions', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(transaction)
            });

            if (!transactionResponse.ok) {
                this.showNotification('Failed to record transaction', 'error');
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

            // Update asset status in database
            const updateResponse = await fetch(`/api/assets/${asset.id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    status: newStatus,
                    assigned_to: assignedTo
                })
            });

            if (!updateResponse.ok) {
                this.showNotification('Failed to update asset status', 'error');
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
            console.error('Asset scan error:', error);
            this.showNotification('Failed to process asset scan. Please try again.', 'error');
        }
    }

    // Data Management
    saveUsers() {
        localStorage.setItem('users', JSON.stringify(this.users));
    }

    saveAssets() {
        localStorage.setItem('assets', JSON.stringify(this.assets));
    }

    saveTransactions() {
        localStorage.setItem('transactions', JSON.stringify(this.transactions));
    }

    saveLogs() {
        localStorage.setItem('logs', JSON.stringify(this.logs));
    }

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
                return { error: 'Asset not found in database.' };
            }
            logEntry.employeeName = asset.issuedTo || asset.assignedTo || '';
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
            const day = now.getDay();
            start = new Date(now.getFullYear(), now.getMonth(), now.getDate() - day);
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

        try {
            // Fetch assets from API
            const assetsResponse = await fetch('/api/assets');
            if (assetsResponse.ok) {
                this.assets = await assetsResponse.json();
                // Update localStorage for compatibility
                this.saveAssets();
            } else {
                console.error('Failed to fetch assets from API');
                // Fall back to localStorage if API fails
                this.assets = JSON.parse(localStorage.getItem('assets')) || [];
            }

            // Fetch recent transactions from API
            const transactionsResponse = await fetch('/api/transactions/recent');
            if (transactionsResponse.ok) {
                this.transactions = await transactionsResponse.json();
                // Update localStorage for compatibility
                this.saveTransactions();
            } else {
                console.error('Failed to fetch transactions from API');
                // Fall back to localStorage if API fails
                this.transactions = JSON.parse(localStorage.getItem('transactions')) || [];
            }
        } catch (error) {
            console.error('Error fetching data:', error);
            // Fall back to localStorage if API fails
            this.assets = JSON.parse(localStorage.getItem('assets')) || [];
            this.transactions = JSON.parse(localStorage.getItem('transactions')) || [];
        }

        const stats = this.getDashboardStats();
        this.updateDashboardStats(stats);
        this.loadRecentTransactions();
        this.loadAssetList();

        // Update welcome message with user name
        const welcomeName = document.getElementById('welcomeName');
        if (welcomeName) {
            const displayName = this.currentUser.firstname || this.currentUser.surname ? `${this.currentUser.firstname || ''} ${this.currentUser.surname || ''}`.trim() : this.currentUser.username;
            welcomeName.textContent = displayName;
        }

        // Show IT Help Desk quick action only for Shadie Louw
        const helpdeskQuickAction = document.getElementById('helpdesk-quick-action');
        if (helpdeskQuickAction) {
            if (this.currentUser.username === 'louwS@namwater.com.na') {
                helpdeskQuickAction.style.display = 'inline-block';
            } else {
                helpdeskQuickAction.style.display = 'none';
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
            .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp))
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
            const dashboardLink = document.querySelector('a[href="dashboard.html"]');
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
            const response = await fetch(`/api/users/${this.currentUser.id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    password: this.hashPassword(newPassword)
                })
            });

            if (!response.ok) {
                this.showNotification('Failed to update password', 'error');
                return;
            }

            // Update current user in storage
            const updatedUser = await response.json();
            this.currentUser = updatedUser;
            localStorage.setItem('currentUser', JSON.stringify(this.currentUser));
            await this.addLog('password_change', `User ${this.currentUser.username} changed password`);
            this.showNotification('Password changed successfully', 'success');
            e.target.reset();
        } catch (error) {
            console.error('Change password error:', error);
            this.showNotification('Failed to change password. Please try again.', 'error');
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
            // First, fetch the asset from the database
            const assetResponse = await fetch(`/api/assets/search/${assetNumber}`);
            if (!assetResponse.ok) {
                this.showNotification('Asset not found', 'error');
                return;
            }
            const asset = await assetResponse.json();

            // Update asset status in database
            const updateResponse = await fetch(`/api/assets/${asset.id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    status: 'issued',
                    assigned_to: Number(issuedTo) || issuedTo || null
                })
            });

            if (!updateResponse.ok) {
                this.showNotification('Failed to update asset status', 'error');
                return;
            }

            // Create transaction in database
            const transaction = {
                assetId: asset.id,
                assetNumber: asset.asset_number,
                action: 'issued',
                userId: this.currentUser?.id,
                userName: issuedBy,
                timestamp: issuedAt,
                location,
                meta: { condition, reason, issuedTo }
            };

            const transactionResponse = await fetch('/api/transactions', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(transaction)
            });

            if (!transactionResponse.ok) {
                this.showNotification('Failed to record transaction', 'error');
                return;
            }

            await this.addLog('asset_issue', `Asset ${asset.asset_number} issued to ${issuedTo}`);
            this.showNotification('Asset issued successfully', 'success');
            e.target.reset();
            this.loadDashboardData();
        } catch (error) {
            console.error('Issue asset error:', error);
            this.showNotification('Failed to issue asset. Please try again.', 'error');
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
            // First, fetch the asset from the database
            const assetResponse = await fetch(`/api/assets/search/${assetNumber}`);
            if (!assetResponse.ok) {
                this.showNotification('Asset not found', 'error');
                return;
            }
            const asset = await assetResponse.json();

            // Update asset status in database
            const updateResponse = await fetch(`/api/assets/${asset.id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    status: 'loaned',
                    assigned_to: Number(issuedTo) || issuedTo || null
                })
            });

            if (!updateResponse.ok) {
                this.showNotification('Failed to update asset status', 'error');
                return;
            }

            // Create transaction in database
            const transaction = {
                assetId: asset.id,
                assetNumber: asset.asset_number,
                action: 'loaned',
                userId: this.currentUser?.id,
                userName: issuedBy,
                timestamp: issuedAt,
                location,
                meta: { deviceName, serialNumber, condition, issuedTo, reason, until }
            };

            const transactionResponse = await fetch('/api/transactions', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(transaction)
            });

            if (!transactionResponse.ok) {
                this.showNotification('Failed to record transaction', 'error');
                return;
            }

            await this.addLog('asset_loan', `Asset ${asset.asset_number} loaned to ${issuedTo}`);
            this.showNotification('Asset loan recorded successfully', 'success');
            e.target.reset();
            this.loadDashboardData();
        } catch (error) {
            console.error('Loan asset error:', error);
            this.showNotification('Failed to loan asset. Please try again.', 'error');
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
            // First, fetch the asset from the database
            const assetResponse = await fetch(`/api/assets/search/${assetNumber}`);
            if (!assetResponse.ok) {
                this.showNotification('Asset not found', 'error');
                return;
            }
            const asset = await assetResponse.json();

            // Update asset status in database
            const updateResponse = await fetch(`/api/assets/${asset.id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    status: 'available',
                    assigned_to: null
                })
            });

            if (!updateResponse.ok) {
                this.showNotification('Failed to update asset status', 'error');
                return;
            }

            // Create transaction in database
            const transaction = {
                assetId: asset.id,
                assetNumber: asset.asset_number,
                action: 'returned',
                userId: this.currentUser?.id,
                userName: this.currentUser?.username,
                timestamp: returnedAt,
                location: asset.location,
                meta: { condition }
            };

            const transactionResponse = await fetch('/api/transactions', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(transaction)
            });

            if (!transactionResponse.ok) {
                this.showNotification('Failed to record transaction', 'error');
                return;
            }

            await this.addLog('asset_return', `Asset ${asset.asset_number} returned`);
            this.showNotification('Asset returned successfully', 'success');
            e.target.reset();
            this.loadDashboardData();
        } catch (error) {
            console.error('Return asset error:', error);
            this.showNotification('Failed to return asset. Please try again.', 'error');
        }
    }

    // Logs
    async addLog(action, message) {
        const logEntry = {
            action,
            message,
            user: this.currentUser?.username || 'system',
            userId: this.currentUser?.id,
            timestamp: new Date().toISOString(),
            ipAddress: '', // Could be populated from client-side
            userAgent: navigator.userAgent
        };

        try {
            await fetch('/api/logs', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(logEntry)
            });
        } catch (error) {
            console.error('Failed to save log:', error);
        }
    }

    // Mock AD search (replace with real AD integration as needed)
    searchActiveDirectory(query) {
        const directory = [
            { id: 101, name: 'Shadie Louw', email: 'louwS@namwater.com.na' },
            { id: 102, name: 'Tjivikua Mc-Claude', email: 'tjivikuaM@namwater.com.na' },
            { id: 103, name: 'Asset Management', email: 'assetmanagement@namwater.com.na' },
        ];
        const term = String(query || '').toLowerCase();
        return directory.filter(e => e.name.toLowerCase().includes(term) || e.email.toLowerCase().includes(term));
    }

    // Report Generation Functions
    generateAssetReport() {
        const container = document.getElementById('assetReportContainer');
        if (!container) return;

        if (this.assets.length === 0) {
            container.innerHTML = '<p>No assets found</p>';
            return;
        }

        let tableRows = '';
        this.assets.forEach(asset => {
            tableRows += '<tr>' +
                '<td>' + (asset.asset_number || asset.assetNumber) + '</td>' +
                '<td>' + asset.type + '</td>' +
                '<td>' + (asset.brand || 'N/A') + '</td>' +
                '<td>' + (asset.model || asset.description || 'N/A') + '</td>' +
                '<td>' + (asset.serial_number || 'N/A') + '</td>' +
                '<td><span class="badge ' + (asset.status === 'available' ? 'success' : 'warning') + '">' + asset.status + '</span></td>' +
                '<td>' + asset.location + '</td>' +
                '<td>' + (asset.condition_status || 'Good') + '</td>' +
                '<td>' + (asset.updated_at ? new Date(asset.updated_at).toLocaleDateString() : 'N/A') + '</td>' +
                '</tr>';
        });

        const tableHTML = '<h3>Asset Inventory Report</h3>' +
            '<table>' +
            '<thead>' +
            '<tr>' +
            '<th>Asset Number</th>' +
            '<th>Type</th>' +
            '<th>Brand</th>' +
            '<th>Model</th>' +
            '<th>Serial Number</th>' +
            '<th>Status</th>' +
            '<th>Location</th>' +
            '<th>Condition</th>' +
            '<th>Last Updated</th>' +
            '</tr>' +
            '</thead>' +
            '<tbody>' +
            tableRows +
            '</tbody>' +
            '</table>';

        container.innerHTML = tableHTML;
    }

    generateTransactionReport() {
        const container = document.getElementById('transactionReportContainer');
        if (!container) return;

        if (this.transactions.length === 0) {
            container.innerHTML = '<p>No transactions found</p>';
            return;
        }

        const tableHTML = `
            <h3>Transaction History Report</h3>
            <table>
                <thead>
                    <tr>
                        <th>Asset</th>
                        <th>Action</th>
                        <th>User</th>
                        <th>Location</th>
                        <th>Condition</th>
                        <th>Timestamp</th>
                    </tr>
                </thead>
                <tbody>
                    ${this.transactions.map(t => `
                        <tr>
                            <td>${t.assetNumber}</td>
                            <td><span class="badge ${t.action === 'in' ? 'success' : 'warning'}">${t.action.toUpperCase()}</span></td>
                            <td>${t.userName}</td>
                            <td>${t.location || 'Main Office'}</td>
                            <td>${t.meta?.condition || 'Good'}</td>
                            <td>${new Date(t.timestamp).toLocaleString()}</td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>
        `;

        container.innerHTML = tableHTML;
    }

    generateUserReport() {
        const container = document.getElementById('userReportContainer');
        if (!container) return;

        if (this.users.length === 0) {
            container.innerHTML = '<p>No users found</p>';
            return;
        }

        const tableHTML = `
            <h3>User Management Report</h3>
            <table>
                <thead>
                    <tr>
                        <th>Name</th>
                        <th>Username</th>
                        <th>Email</th>
                        <th>Role</th>
                        <th>Created Date</th>
                        <th>Status</th>
                    </tr>
                </thead>
                <tbody>
                    ${this.users.map(user => `
                        <tr>
                            <td>${user.firstname || ''} ${user.surname || ''} ${user.name || ''}`.trim()</td>
                            <td>${user.username}</td>
                            <td>${user.email || 'N/A'}</td>
                            <td><span class="badge ${user.role === 'admin' ? 'success' : 'info'}">${user.role}</span></td>
                            <td>${user.createdAt ? new Date(user.createdAt).toLocaleDateString() : 'N/A'}</td>
                            <td><span class="badge success">Active</span></td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>
        `;

        container.innerHTML = tableHTML;
    }

    generateHelpdeskReport() {
        const container = document.getElementById('helpdeskReportContainer');
        if (!container) return;

        // For now, show a placeholder since helpdesk functionality is not fully implemented
        const tableHTML = `
            <h3>Helpdesk Activity Report</h3>
            <p>Helpdesk functionality is currently under development.</p>
            <div class="dashboard-card">
                <h4>Summary Statistics</h4>
                <p>Total Tickets: 0</p>
                <p>Open Tickets: 0</p>
                <p>Resolved Tickets: 0</p>
                <p>Average Resolution Time: N/A</p>
            </div>
        `;

        container.innerHTML = tableHTML;
    }

    generateEntranceLogReport() {
        const container = document.getElementById('entranceLogReportContainer');
        if (!container) return;

        const entranceLogs = this.getEntranceLogs();

        if (entranceLogs.length === 0) {
            container.innerHTML = '<p>No entrance logs found</p>';
            return;
        }

        const tableHTML = `
            <h3>Entrance Scan Logs Report</h3>
            <table>
                <thead>
                    <tr>
                        <th>Asset Number</th>
                        <th>Laptop Type</th>
                        <th>Employee Name</th>
                        <th>Brand</th>
                        <th>Model</th>
                        <th>Serial Number</th>
                        <th>Purpose</th>
                        <th>Condition</th>
                        <th>Action</th>
                        <th>Officer</th>
                        <th>Timestamp</th>
                    </tr>
                </thead>
                <tbody>
                    ${entranceLogs.map(log => `
                        <tr>
                            <td>${log.assetNumber}</td>
                            <td><span class="badge ${log.laptopType === 'company' ? 'success' : 'info'}">${log.laptopType}</span></td>
                            <td>${log.employeeName || 'N/A'}</td>
                            <td>${log.laptopBrand || 'N/A'}</td>
                            <td>${log.laptopModel || 'N/A'}</td>
                            <td>${log.serialNumber || 'N/A'}</td>
                            <td>${log.purpose || 'N/A'}</td>
                            <td>${log.condition || 'Good'}</td>
                            <td><span class="badge ${log.action === 'check_in' ? 'success' : 'warning'}">${log.action.replace('_', ' ').toUpperCase()}</span></td>
                            <td>${log.officerName}</td>
                            <td>${new Date(log.timestamp).toLocaleString()}</td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>
        `;

        container.innerHTML = tableHTML;
    }
}

// Initialize the application
const app = new AssetManagementSystem();

// Global functions for HTML onclick handlers
function togglePasswordVisibility(inputId) {
    const input = document.getElementById(inputId);
    const eye = input.nextElementSibling;
    
    if (input.type === 'password') {
        input.type = 'text';
        eye.textContent = '🙈';
    } else {
        input.type = 'password';
        eye.textContent = '👁';
    }
}

// --- Helpdesk Navigation & Actions Implementation ---

// Only allow helpdesk actions if user can access
function setupHelpdeskNavigation() {
    const dashboardBtn = document.getElementById('helpdesk-dashboard-btn');
    const allTicketsBtn = document.getElementById('helpdesk-all-tickets-btn');
    const newTicketBtn = document.getElementById('helpdesk-new-ticket-btn');
    const myTicketsBtn = document.getElementById('helpdesk-my-tickets-btn');
    const reportsBtn = document.getElementById('helpdesk-reports-btn');
    const contentDiv = document.getElementById('content');

    if (!dashboardBtn || !allTicketsBtn || !newTicketBtn || !myTicketsBtn || !reportsBtn || !contentDiv) return;

    dashboardBtn.onclick = () => showHelpdeskDashboard(contentDiv);
    allTicketsBtn.onclick = () => showHelpdeskAllTickets(contentDiv);
    newTicketBtn.onclick = () => showHelpdeskNewTicket(contentDiv);
    myTicketsBtn.onclick = () => showHelpdeskMyTickets(contentDiv);
    reportsBtn.onclick = () => showHelpdeskReports(contentDiv);

    // Show dashboard by default
    showHelpdeskDashboard(contentDiv);
}

function showHelpdeskDashboard(contentDiv) {
    contentDiv.innerHTML = `
        <h2>Dashboard</h2>
        <p>Overview of helpdesk activities and ticket stats.</p>
    `;
}

function showHelpdeskAllTickets(contentDiv) {
    contentDiv.innerHTML = `
        <h2>All Tickets</h2>
        <p>All submitted tickets will be listed here.</p>
    `;
}

function showHelpdeskNewTicket(contentDiv) {
    contentDiv.innerHTML = `
        <h2>New Ticket</h2>
        <form id="helpdeskNewTicketForm">
            <label>Subject:<br>
                <input type="text" name="subject" required>
            </label><br><br>
            <label>Description:<br>
                <textarea name="description" rows="4" required></textarea>
            </label><br><br>
            <button type="submit">Submit Ticket</button>
        </form>
    `;
    const form = document.getElementById('helpdeskNewTicketForm');
    if (form) {
        form.onsubmit = function(e) {
            e.preventDefault();
            app.showNotification('Ticket submitted!', 'success');
            form.reset();
        };
    }
}

function showHelpdeskMyTickets(contentDiv) {
    contentDiv.innerHTML = `
        <h2>My Tickets</h2>
        <p>Your submitted tickets will be shown here.</p>
    `;
}

function showHelpdeskReports(contentDiv) {
    contentDiv.innerHTML = `
        <h2>Reports</h2>
        <p>Helpdesk reports and analytics will be displayed here.</p>
    `;
}

// Attach helpdesk navigation if on helpdesk.html and user is allowed
document.addEventListener('DOMContentLoaded', () => {
    if (window.location.pathname.endsWith('helpdesk.html') && app.canAccessHelpDesk()) {
        setupHelpdeskNavigation();
    }
});

// This code runs in the browser, not in Node.js!
async function loginUser(username, password) {
  try {
    const response = await fetch('http://localhost:3000/api/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, password })
    });
    if (!response.ok) {
      const errorData = await response.json();
      alert(errorData.error || 'Login failed');
      return null;
    }
    const user = await response.json();
    sessionStorage.setItem('user', JSON.stringify(user));
    window.location.href = 'dashboard.html';
    return user;
  } catch (error) {
    alert('Network error: ' + error.message);
    return null;
  }
}

document.getElementById('loginForm').addEventListener('submit', function(e) {
  e.preventDefault();
  const username = document.getElementById('username').value;
  const password = document.getElementById('password').value;
  loginUser(username, password);
});