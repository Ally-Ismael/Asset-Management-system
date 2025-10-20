// Asset Management System - Main Application

interface User {
    id?: number;
    username: string;
    password: string;
    firstname?: string;
    surname?: string;
    email?: string;
    role: string;
    createdAt?: string;
    name?: string;
}

interface Asset {
    id?: number;
    asset_number: string;
    assetNumber?: string;
    type: string;
    description: string;
    status: string;
    location: string;
    purchase_date?: string;
    serial_number?: string;
    module_or_mac?: string;
    created_by?: number;
    brand?: string;
    model?: string;
    condition_status?: string;
    updated_at?: string;
    assigned_to?: number | string | null;
    issuedTo?: string;
}

interface Transaction {
    id?: number;
    assetId: number;
    assetNumber: string;
    action: string;
    userId?: number;
    userName: string;
    timestamp: string;
    location?: string;
    meta?: {
        condition?: string;
        reason?: string;
        issuedTo?: string;
        deviceName?: string;
        serialNumber?: string;
        until?: string;
        loanedTo?: string; // <-- add this
        notes?: string;    // <-- add this
        dueDate?: string;  // <-- add if you use it
    };
}

interface LogEntry {
    id?: string;
    action: string;
    message: string;
    user: string;
    userId?: number;
    timestamp: string;
    ipAddress: string;
    userAgent: string;
}

interface EntranceLog {
    id: string;
    assetNumber: string;
    laptopType: 'company' | 'personal';
    employeeName: string;
    laptopBrand: string;
    laptopModel: string;
    serialNumber: string;
    purpose: string;
    condition: string;
    notes: string;
    action: 'check_in' | 'check_out';
    timestamp: string;
    officerName: string;
    location: string;
}

interface DashboardStats {
    totalAssets: number;
    availableAssets: number;
    checkedOutAssets: number;
    totalTransactions: number;
    todayTransactions: number;
}

class AssetManagementSystemApp {
    private users: User[] = [];
    private assets: Asset[] = [];
    private transactions: Transaction[] = [];
    private logs: LogEntry[] = [];
    private currentUser: User | null = JSON.parse(localStorage.getItem('currentUser') || 'null');

    constructor() {
        this.init();
    }

    private init(): void {
        this.setupEventListeners();
        this.checkAuthStatus();
        this.loadDashboardData();
        this.setupLogoutListener();
        this.updateWelcomeMessage();
        this.updateQuickActions();
    }

    private setupLogoutListener(): void {
        document.body.addEventListener('click', (e) => {
            if (e.target && (e.target as HTMLElement).id === 'logoutBtn') {
                this.logout();
            }
        });
    }

    private updateWelcomeMessage(): void {
        const welcomeName = document.getElementById('welcomeName') as HTMLElement;
        if (welcomeName && this.currentUser) {
            const displayName = this.currentUser.firstname || this.currentUser.surname ? `${this.currentUser.firstname || ''} ${this.currentUser.surname || ''}`.trim() : this.currentUser.username;
            welcomeName.textContent = displayName;
        }
    }

    private updateQuickActions(): void {
        const helpdeskQuickAction = document.getElementById('helpdesk-quick-action') as HTMLElement;
        if (helpdeskQuickAction) {
            if (this.canAccessITHelpdesk()) {
                helpdeskQuickAction.style.display = 'inline-block';
            } else {
                helpdeskQuickAction.style.display = 'none';
            }
        }
    }

    private updateUserManagementSection(): void {
        const userManagementSection = document.getElementById('userManagementSection') as HTMLElement;
        if (userManagementSection) {
            if (this.canManageUsers()) {
                userManagementSection.style.display = 'block';
            } else {
                userManagementSection.style.display = 'none';
            }
        }
    }

    private showAddUserForm(): void {
        const content = document.getElementById('userManagementContent') as HTMLElement;
        if (!content) return;

        content.innerHTML = `
            <form id="addUserForm" class="grid-auto-fit">
                <div class="form-group">
                    <label for="newUsername">Username (Email)</label>
                    <input type="email" id="newUsername" name="username" required>
                </div>
                <div class="form-group">
                    <label for="newPassword">Password</label>
                    <input type="password" id="newPassword" name="password" required>
                </div>
                <div class="form-group">
                    <label for="firstname">First Name</label>
                    <input type="text" id="firstname" name="firstname">
                </div>
                <div class="form-group">
                    <label for="surname">Surname</label>
                    <input type="text" id="surname" name="surname">
                </div>
                <div class="form-group">
                    <label for="userRole">Role</label>
                    <select id="userRole" name="role" required>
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

        const addUserForm = document.getElementById('addUserForm') as HTMLFormElement;
        if (addUserForm) {
            addUserForm.addEventListener('submit', (e) => this.handleAddUser(e));
        }
    }

    private async handleAddUser(e: Event): Promise<void> {
        e.preventDefault();
        const formData = new FormData(e.target as HTMLFormElement);

        const userData = {
            username: formData.get('username') as string,
            password: formData.get('password') as string,
            firstname: formData.get('firstname') as string,
            surname: formData.get('surname') as string,
            role: formData.get('role') as string
        };

        try {
            const response = await fetch('/api/users', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(userData)
            });

            if (response.ok) {
                this.showNotification('User added successfully!', 'success');
                (e.target as HTMLFormElement).reset();
                this.loadUserList();
            } else {
                const error = await response.json();
                this.showNotification(`Failed to add user: ${error.error}`, 'error');
            }
        } catch (error) {
            console.error('Add user error:', error);
            this.showNotification('Failed to add user. Please try again.', 'error');
        }
    }

    private async loadUserList(): Promise<void> {
        const content = document.getElementById('userManagementContent') as HTMLElement;
        if (!content) return;

        try {
            const response = await fetch('/api/users');
            if (response.ok) {
                const users: User[] = await response.json();
                const tableHTML = `
                    <h4>All Users</h4>
                    <table>
                        <thead>
                            <tr>
                                <th>Username</th>
                                <th>Name</th>
                                <th>Role</th>
                                <th>Created</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${users.map(user => `
                                <tr>
                                    <td>${user.username}</td>
                                    <td>${user.firstname || ''} ${user.surname || ''}</td>
                                    <td><span class="badge ${user.role === 'admin' ? 'success' : 'warning'}">${user.role}</span></td>
                                    <td>${user.createdAt ? new Date(user.createdAt).toLocaleDateString() : 'N/A'}</td>
                                    <td>
                                        <button class="btn btn-primary btn-sm" onclick="app.editUser('${user.id}')">Edit</button>
                                        <button class="btn btn-danger btn-sm" onclick="app.deleteUser('${user.id}')">Delete</button>
                                    </td>
                                </tr>
                            `).join('')}
                        </tbody>
                    </table>
                `;
                content.innerHTML = tableHTML;
            } else {
                content.innerHTML = '<p>Failed to load users</p>';
            }
        } catch (error) {
            console.error('Load users error:', error);
            content.innerHTML = '<p>Failed to load users</p>';
        }
    }

    public async editUser(userId: string): Promise<void> {
        this.showNotification('Edit user functionality coming soon', 'info');
    }

    public async deleteUser(userId: string): Promise<void> {
        if (!confirm('Are you sure you want to delete this user?')) return;

        try {
            const response = await fetch(`/api/users/${userId}`, {
                method: 'DELETE'
            });

            if (response.ok) {
                this.showNotification('User deleted successfully', 'success');
                this.loadUserList();
            } else {
                this.showNotification('Failed to delete user', 'error');
            }
        } catch (error) {
            console.error('Delete user error:', error);
            this.showNotification('Failed to delete user', 'error');
        }
    }

    private setupEventListeners(): void {
        this.handleNavigation();
        this.setupFormSubmissions();
        document.addEventListener('DOMContentLoaded', () => {
            // Additional setup if needed
        });
    }

    private handleNavigation(): void {
        const currentPage = window.location.pathname.split('/').pop() || 'index.html';
        const navLinks = document.querySelectorAll('.nav-link');
        navLinks.forEach(link => {
            link.classList.remove('active');
            if (link.getAttribute('href') === currentPage) {
                link.classList.add('active');
            }
        });
    }

    private setupFormSubmissions(): void {
        const loginForm = document.getElementById('loginForm') as HTMLFormElement;
        if (loginForm) {
            loginForm.addEventListener('submit', (e) => this.handleLogin(e));
        }
        const changePasswordForm = document.getElementById('changePasswordForm') as HTMLFormElement;
        if (changePasswordForm) {
            changePasswordForm.addEventListener('submit', (e) => this.handleChangePassword(e));
        }
        const scanForm = document.getElementById('scanForm') as HTMLFormElement;
        if (scanForm) {
            scanForm.addEventListener('submit', (e) => this.handleAssetScan(e));
        }
        const addAssetForm = document.getElementById('addAssetForm') as HTMLFormElement;
        if (addAssetForm) {
            addAssetForm.addEventListener('submit', (e) => this.handleAddAsset(e));
        }
        const issueAssetForm = document.getElementById('issueAssetForm') as HTMLFormElement;
        if (issueAssetForm) {
            issueAssetForm.addEventListener('submit', (e) => this.handleIssueAsset(e));
        }
        const loanAssetForm = document.getElementById('loanAssetForm') as HTMLFormElement;
        if (loanAssetForm) {
            loanAssetForm.addEventListener('submit', (e) => this.handleLoanAsset(e));
        }
        const returnAssetForm = document.getElementById('returnAssetForm') as HTMLFormElement;
        if (returnAssetForm) {
            returnAssetForm.addEventListener('submit', (e) => this.handleReturnLoan(e));
        }
    }

    public canAccessHelpDesk(): boolean {
        if (!this.currentUser) return false;
        if (this.currentUser.role === 'officer') return false;
        return true;
    }

    public canManageUsers(): boolean {
        return this.currentUser !== null && (
            this.currentUser.username === 'tjivikuaM@namwater.com.na' ||
            this.currentUser.username === 'shihepoV@namwater.com.na'
        );
    }

    public canAccessITHelpdesk(): boolean {
        if (!this.currentUser) return false;
        if (this.currentUser.role === 'officer') return false;
        return true;
    }

    private async handleLogin(e: Event): Promise<void> {
        e.preventDefault();
        const formData = new FormData(e.target as HTMLFormElement);

        const username = formData.get('username') as string;
        const password = formData.get('password') as string;

        try {
            const response = await fetch('/api/login', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ username, password })
            });

            if (response.ok) {
                const user: User = await response.json();
                this.currentUser = user;
                localStorage.setItem('currentUser', JSON.stringify(user));
                this.showNotification('Login successful!', 'success');
                setTimeout(() => {
                    if (
                        user.username === 'officer1@namwater.com.na' ||
                        user.username === 'officer2@namwater.com.na'
                    ) {
                        window.location.href = 'scan.html';
                    } else {
                        window.location.href = 'dashboard_updated.html';
                    }
                }, 1000);
            } else {
                this.showNotification('Invalid username or password', 'error');
            }
        } catch (error) {
            console.error('Login error:', error);
            this.showNotification('Login failed. Please try again.', 'error');
        }
    }

    private logout(): void {
        this.currentUser = null;
        localStorage.removeItem('currentUser');
        this.showNotification('Logged out successfully', 'success');
        setTimeout(() => {
            window.location.href = 'index.html';
        }, 1000);
    }

    private async handleAddAsset(e: Event): Promise<void> {
        e.preventDefault();
        if (!this.currentUser) {
            this.showNotification('You must be logged in to add assets', 'error');
            return;
        }
        const allowedUsernames = ['tjivikuaM@namwater.com.na', 'AssetmanagementAD'];
        if (!allowedUsernames.includes(this.currentUser.username)) {
            this.showNotification('You do not have permission to add assets', 'error');
            return;
        }

        const formData = new FormData(e.target as HTMLFormElement);

        const assetData: Partial<Asset> = {
            asset_number: this.normalizeAssetNumber(formData.get('assetNumber') as string),
            type: formData.get('assetType') as string,
            description: formData.get('description') as string,
            status: 'available',
            location: formData.get('location') as string,
            purchase_date: formData.get('purchaseDate') as string,
            serial_number: formData.get('serialNumber') as string || '',
            module_or_mac: formData.get('moduleOrMac') as string || '',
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
                const newAsset: Asset = await response.json();
                this.showNotification('Asset added successfully!', 'success');
                (e.target as HTMLFormElement).reset();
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

    private async handleAssetScan(e: Event): Promise<void> {
        e.preventDefault();
        const formData = new FormData(e.target as HTMLFormElement);

        const assetNumber = this.normalizeAssetNumber(formData.get('assetNumber') as string);
        const action = formData.get('action') as string;

        try {
            const assetResponse = await fetch(`/api/assets/search/${assetNumber}`);
            if (!assetResponse.ok) {
                this.showNotification('Asset not found', 'error');
                return;
            }
            const asset: Asset = await assetResponse.json();

            const transaction: Transaction = {
                assetId: asset.id!,
                assetNumber: asset.asset_number,
                action: action,
                userId: this.currentUser?.id,
                userName: this.currentUser?.username || 'system',
                timestamp: new Date().toISOString(),
                location: formData.get('location') as string || 'Main Office'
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
            (e.target as HTMLFormElement).reset();
            this.loadDashboardData();

        } catch (error) {
            console.error('Asset scan error:', error);
            this.showNotification('Failed to process asset scan. Please try again.', 'error');
        }
    }

    private saveUsers(): void {
        localStorage.setItem('users', JSON.stringify(this.users));
    }

    private saveAssets(): void {
        localStorage.setItem('assets', JSON.stringify(this.assets));
    }

    private saveTransactions(): void {
        localStorage.setItem('transactions', JSON.stringify(this.transactions));
    }

    private saveLogs(): void {
        localStorage.setItem('logs', JSON.stringify(this.logs));
    }

    private getEntranceLogs(): EntranceLog[] {
        return JSON.parse(localStorage.getItem('entranceLogs') || '[]');
    }

    private saveEntranceLogs(logs: EntranceLog[]): void {
        localStorage.setItem('entranceLogs', JSON.stringify(logs));
    }

    public handleEntranceScan(assetNumber: string, isCompanyPC: boolean, officer: string, checkType: string, manualData: any = {}): { success: boolean; log?: EntranceLog; error?: string } {
        const logs = this.getEntranceLogs();
        let logEntry: EntranceLog = {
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

    public getEntranceLogsByPeriod(period: string = 'daily'): EntranceLog[] {
        const logs = this.getEntranceLogs();
        const now = new Date();
        let start: Date;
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

    private async loadDashboardData(): Promise<void> {
        if (!this.currentUser) return;

        const dashboard = document.getElementById('dashboard') as HTMLElement;
        if (!dashboard) return;

        try {
            const assetsResponse = await fetch('/api/assets');
            if (assetsResponse.ok) {
                this.assets = await assetsResponse.json();
                this.saveAssets();
            } else {
                console.error('Failed to fetch assets from API');
                this.assets = JSON.parse(localStorage.getItem('assets') || '[]');
            }

            const transactionsResponse = await fetch('/api/transactions/recent?limit=10');
            if (transactionsResponse.ok) {
                this.transactions = await transactionsResponse.json();
                this.saveTransactions();
            } else {
                console.error('Failed to fetch transactions from API');
                this.transactions = JSON.parse(localStorage.getItem('transactions') || '[]');
            }
        } catch (error) {
            console.error('Error fetching data:', error);
            this.assets = JSON.parse(localStorage.getItem('assets') || '[]');
            this.transactions = JSON.parse(localStorage.getItem('transactions') || '[]');
        }

        const stats = this.getDashboardStats();
        this.updateDashboardStats(stats);
        this.loadRecentTransactions();
        this.loadAssetList();

        const welcomeName = document.getElementById('welcomeName') as HTMLElement;
        if (welcomeName) {
            const displayName = this.currentUser.firstname || this.currentUser.surname ? `${this.currentUser.firstname || ''} ${this.currentUser.surname || ''}`.trim() : this.currentUser.username;
            welcomeName.textContent = displayName;
        }

        const helpdeskQuickAction = document.getElementById('helpdesk-quick-action') as HTMLElement;
        if (helpdeskQuickAction) {
            if (this.canAccessITHelpdesk()) {
                helpdeskQuickAction.style.display = 'inline-block';
            } else {
                helpdeskQuickAction.style.display = 'none';
            }
        }

        this.updateUserManagementSection();

        this.loadNotifications();
    }

    private async loadNotifications(): Promise<void> {
        const notificationsSection = document.getElementById('notificationsSection') as HTMLElement;
        const notificationsList = document.getElementById('notificationsList') as HTMLElement;
        if (!notificationsSection || !notificationsList) return;

        if (!this.currentUser ||
            (this.currentUser.username !== 'tjivikuaM@namwater.com.na' &&
             this.currentUser.username !== 'shihepoV@namwater.com.na')) {
            notificationsSection.style.display = 'none';
            return;
        }

        try {
            const response = await fetch(`/api/notifications?userId=${this.currentUser.id}`);
            if (response.ok) {
                const notifications = await response.json();
                if (notifications.length > 0) {
                    notificationsSection.style.display = 'block';
                    const notificationsHTML = notifications.map((notification: any) => `
                        <div class="notification-item ${notification.type || 'info'}">
                            <h4>${notification.title}</h4>
                            <p>${notification.message}</p>
                            <small>${new Date(notification.created_at).toLocaleDateString()}</small>
                        </div>
                    `).join('');
                    notificationsList.innerHTML = notificationsHTML;
                } else {
                    notificationsSection.style.display = 'none';
                }
            } else {
                notificationsSection.style.display = 'none';
            }
        } catch (error) {
            console.error('Failed to load notifications:', error);
            notificationsSection.style.display = 'none';
        }
    }

    private getDashboardStats(): DashboardStats {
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

    private updateDashboardStats(stats: DashboardStats): void {
        const statsContainer = document.getElementById('dashboardStats') as HTMLElement;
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

    private loadRecentTransactions(): void {
        const container = document.getElementById('recentTransactions') as HTMLElement;
        if (!container) return;

        const recentTransactions = this.transactions
            .sort((a, b) => new Date(b.timestamp).valueOf() - new Date(a.timestamp).valueOf())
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

    private loadAssetList(): void {
        const container = document.getElementById('assetList') as HTMLElement;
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

    private normalizeAssetNumber(raw: string): string {
        if (!raw) return '';
        const trimmed = String(raw).trim();
        return trimmed.startsWith('NWC') ? trimmed : `NWC${trimmed}`;
    }

    private showNotification(message: string, type: string = 'info'): void {
        const notification = document.createElement('div');
        notification.className = `notification ${type}`;
        notification.textContent = message;
        document.body.appendChild(notification);
        setTimeout(() => {
            notification.remove();
        }, 5000);
    }

    private checkAuthStatus(): void {
        const dashboard = document.getElementById('dashboard') as HTMLElement;
        if (this.currentUser) {
            const loginLink = document.querySelector('a[href="login.html"]') as HTMLElement;
            if (loginLink) loginLink.style.display = 'none';
            document.querySelectorAll('a[href="register.html"]').forEach(a => (a as HTMLElement).style.display = 'none');
            if (dashboard) dashboard.style.display = 'block';
        } else {
            const dashboardLink = document.querySelector('a[href="dashboard.html"]') as HTMLElement;
            if (dashboardLink) dashboardLink.style.display = 'none';
            if (dashboard) dashboard.style.display = 'none';
        }
    }

    public scanAsset(assetNumber: string): void {
        const assetNumberInput = document.getElementById('assetNumber') as HTMLInputElement;
        if (assetNumberInput) {
            assetNumberInput.value = assetNumber;
        }
        window.location.href = 'scan.html';
    }

    private async handleChangePassword(e: Event): Promise<void> {
        e.preventDefault();
        if (!this.currentUser) return;
        const formData = new FormData(e.target as HTMLFormElement);
        const currentPassword = formData.get('currentPassword') as string;
        const newPassword = formData.get('newPassword') as string;
        const confirmPassword = formData.get('confirmPassword') as string;

        if (!newPassword || newPassword !== confirmPassword) {
            this.showNotification('New passwords do not match', 'error');
            return;
        }

        try {
            const response = await fetch(`/api/users/${this.currentUser.id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    currentPassword: currentPassword,
                    newPassword: newPassword
                })
            });

            if (!response.ok) {
                const error = await response.json();
                this.showNotification(`Failed to update password: ${error.error}`, 'error');
                return;
            }

            const updatedUser: User = await response.json();
            this.currentUser = updatedUser;
            localStorage.setItem('currentUser', JSON.stringify(this.currentUser));
            await this.addLog('password_change', `User ${this.currentUser.username} changed password`);
            this.showNotification('Password changed successfully', 'success');
            (e.target as HTMLFormElement).reset();
        } catch (error) {
            console.error('Change password error:', error);
            this.showNotification('Failed to change password. Please try again.', 'error');
        }
    }

    private async handleIssueAsset(e: Event): Promise<void> {
        e.preventDefault();
        const formData = new FormData(e.target as HTMLFormElement);
        const assetNumberRaw = formData.get('assetNumber') as string;
        const assetNumber = this.normalizeAssetNumber(assetNumberRaw);
        const issuedTo = formData.get('issuedTo') as string;
        const issuedBy = this.currentUser?.username || 'system';
        const location = formData.get('location') as string;
        const condition = formData.get('condition') as string;
        const reason = formData.get('reason') as string;
        const issuedAt = formData.get('issuedAt') as string || new Date().toISOString();

        try {
            const assetResponse = await fetch(`/api/assets/search/${assetNumber}`);
            if (!assetResponse.ok) {
                this.showNotification('Asset not found', 'error');
                return;
            }
            const asset: Asset = await assetResponse.json();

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

            const transaction: Transaction = {
                assetId: asset.id!,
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

            this.showNotification('Asset issued successfully!', 'success');
            (e.target as HTMLFormElement).reset();
            this.loadDashboardData();
        } catch (error) {
            console.error('Issue asset error:', error);
            this.showNotification('Failed to issue asset. Please try again.', 'error');
        }
    }

    private async handleLoanAsset(e: Event): Promise<void> {
        e.preventDefault();
        const formData = new FormData(e.target as HTMLFormElement);
        const assetNumberRaw = formData.get('assetNumber') as string;
        const assetNumber = this.normalizeAssetNumber(assetNumberRaw);
        const loanedTo = formData.get('loanedTo') as string;
        const loanedBy = this.currentUser?.username || 'system';
        const location = formData.get('location') as string;
        const condition = formData.get('condition') as string;
        const reason = formData.get('reason') as string;
        const loanedAt = formData.get('loanedAt') as string || new Date().toISOString();
        const dueDate = formData.get('dueDate') as string || new Date(new Date().setDate(new Date().getDate() + 30)).toISOString();

        try {
            const assetResponse = await fetch(`/api/assets/search/${assetNumber}`);
            if (!assetResponse.ok) {
                this.showNotification('Asset not found', 'error');
                return;
            }
            const asset: Asset = await assetResponse.json();

            const updateResponse = await fetch(`/api/assets/${asset.id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    status: 'loaned',
                    assigned_to: Number(loanedTo) || loanedTo || null
                })
            });

            if (!updateResponse.ok) {
                this.showNotification('Failed to update asset status', 'error');
                return;
            }

            const transaction: Transaction = {
                assetId: asset.id!,
                assetNumber: asset.asset_number,
                action: 'loaned',
                userId: this.currentUser?.id,
                userName: loanedBy,
                timestamp: loanedAt,
                location,
                meta: { condition, reason, loanedTo, dueDate }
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

            this.showNotification('Asset loaned successfully!', 'success');
            (e.target as HTMLFormElement).reset();
            this.loadDashboardData();
        } catch (error) {
            console.error('Loan asset error:', error);
            this.showNotification('Failed to loan asset. Please try again.', 'error');
        }
    }

    private async handleReturnLoan(e: Event): Promise<void> {
        e.preventDefault();
        const formData = new FormData(e.target as HTMLFormElement);
        const assetNumberRaw = formData.get('assetNumber') as string;
        const assetNumber = this.normalizeAssetNumber(assetNumberRaw);
        const returnedBy = this.currentUser?.username || 'system';
        const location = formData.get('location') as string;
        const condition = formData.get('condition') as string;
        const notes = formData.get('notes') as string;
        const returnedAt = formData.get('returnedAt') as string || new Date().toISOString();

        try {
            const assetResponse = await fetch(`/api/assets/search/${assetNumber}`);
            if (!assetResponse.ok) {
                this.showNotification('Asset not found', 'error');
                return;
            }
            const asset: Asset = await assetResponse.json();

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

            const transaction: Transaction = {
                assetId: asset.id!,
                assetNumber: asset.asset_number,
                action: 'returned',
                userId: this.currentUser?.id,
                userName: returnedBy,
                timestamp: returnedAt,
                location,
                meta: { condition, notes }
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

            this.showNotification('Asset returned successfully!', 'success');
            (e.target as HTMLFormElement).reset();
            this.loadDashboardData();
        } catch (error) {
            console.error('Return loan error:', error);
            this.showNotification('Failed to return asset. Please try again.', 'error');
        }
    }

    private async addLog(action: string, message: string): Promise<void> {
        const log: LogEntry = {
            action,
            message,
            user: this.currentUser?.username || 'system',
            userId: this.currentUser?.id,
            timestamp: new Date().toISOString(),
            ipAddress: '', // Fill if you have this info
            userAgent: navigator.userAgent
        };
        // Optionally send to backend:
        // await fetch('/api/logs', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(log) });
        this.logs.push(log);
        this.saveLogs();
    }
}

// Initialize the application
const assetManagementApp = new AssetManagementSystemApp();
(window as any).app = assetManagementApp;
