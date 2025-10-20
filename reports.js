// Reports Application Logic
class ReportsApp {
    constructor() {
        this.currentUser = JSON.parse(localStorage.getItem('currentUser') || 'null');
        this.apiBase = 'http://localhost:3000/api';
        
        // Cache for report data
        this.reportData = {
            assets: [],
            transactions: [],
            users: [],
            helpdesk: [],
            singleItem: []
        };
        
        this.init();
    }

    init() {
        if (!this.currentUser) {
            window.location.href = 'login.html';
            return;
        }
        
        // Load initial data
        this.loadAllData();
    }

    async loadAllData() {
        try {
            await Promise.all([
                this.loadAssets(),
                this.loadTransactions(),
                this.loadUsers(),
                this.loadHelpdeskTickets()
            ]);
        } catch (error) {
            console.error('Error loading report data:', error);
        }
    }

    async loadAssets() {
        try {
            const response = await fetch(`${this.apiBase}/assets`);
            if (response.ok) {
                this.reportData.assets = await response.json();
            }
        } catch (error) {
            console.error('Error loading assets:', error);
        }
    }

    async loadTransactions() {
        try {
            const response = await fetch(`${this.apiBase}/transactions`);
            if (response.ok) {
                this.reportData.transactions = await response.json();
            }
        } catch (error) {
            console.error('Error loading transactions:', error);
        }
    }

    async loadUsers() {
        try {
            const response = await fetch(`${this.apiBase}/users`);
            if (response.ok) {
                this.reportData.users = await response.json();
            }
        } catch (error) {
            console.error('Error loading users:', error);
        }
    }

    async loadHelpdeskTickets() {
        try {
            const response = await fetch(`${this.apiBase}/helpdesk/tickets`);
            if (response.ok) {
                this.reportData.helpdesk = await response.json();
            }
        } catch (error) {
            console.error('Error loading helpdesk tickets:', error);
        }
    }

    // =================== SINGLE ITEM SEARCH ===================
    searchSingleItem() {
        const searchQuery = document.getElementById('singleSearch').value.trim().toLowerCase();
        const resultsDiv = document.getElementById('singleItemResults');
        
        if (searchQuery.length < 2) {
            resultsDiv.innerHTML = '<p style="color: #999; text-align: center; padding: 2rem;">Enter at least 2 characters to search...</p>';
            return;
        }

        // Search in assets
        const assetResults = this.reportData.assets.filter(asset => 
            asset.asset_number?.toLowerCase().includes(searchQuery) ||
            asset.serial_number?.toLowerCase().includes(searchQuery) ||
            asset.type?.toLowerCase().includes(searchQuery) ||
            asset.brand?.toLowerCase().includes(searchQuery) ||
            asset.model?.toLowerCase().includes(searchQuery)
        );

        // Search in users
        const userResults = this.reportData.users.filter(user =>
            user.email?.toLowerCase().includes(searchQuery) ||
            user.username?.toLowerCase().includes(searchQuery) ||
            user.firstname?.toLowerCase().includes(searchQuery) ||
            user.surname?.toLowerCase().includes(searchQuery)
        );

        // Search in transactions
        const transactionResults = this.reportData.transactions.filter(transaction =>
            transaction.id?.toString().includes(searchQuery) ||
            transaction.asset_number?.toLowerCase().includes(searchQuery) ||
            transaction.performed_by?.toLowerCase().includes(searchQuery)
        );

        // Store for export
        this.reportData.singleItem = [
            ...assetResults.map(a => ({ type: 'Asset', ...a })),
            ...userResults.map(u => ({ type: 'User', ...u })),
            ...transactionResults.map(t => ({ type: 'Transaction', ...t }))
        ];

        // Render results
        if (this.reportData.singleItem.length === 0) {
            resultsDiv.innerHTML = '<p style="color: #999; text-align: center; padding: 2rem;">No results found.</p>';
            return;
        }

        let html = '';

        // Render assets
        if (assetResults.length > 0) {
            html += '<h4 style="margin-top: 1.5rem; color: #333;">Assets Found</h4>';
            assetResults.forEach(asset => {
                html += `
                    <div class="item-details">
                        <div class="detail-row">
                            <span class="detail-label">Asset Number:</span>
                            <span class="detail-value">${this.escapeHtml(asset.asset_number || 'N/A')}</span>
                        </div>
                        <div class="detail-row">
                            <span class="detail-label">Type:</span>
                            <span class="detail-value">${this.escapeHtml(asset.type || 'N/A')}</span>
                        </div>
                        <div class="detail-row">
                            <span class="detail-label">Brand/Model:</span>
                            <span class="detail-value">${this.escapeHtml(asset.brand || 'N/A')} / ${this.escapeHtml(asset.model || 'N/A')}</span>
                        </div>
                        <div class="detail-row">
                            <span class="detail-label">Serial Number:</span>
                            <span class="detail-value">${this.escapeHtml(asset.serial_number || 'N/A')}</span>
                        </div>
                        <div class="detail-row">
                            <span class="detail-label">Status:</span>
                            <span class="detail-value"><span class="badge ${asset.status === 'available' ? 'success' : 'warning'}">${this.escapeHtml(asset.status || 'N/A')}</span></span>
                        </div>
                        <div class="detail-row">
                            <span class="detail-label">Location:</span>
                            <span class="detail-value">${this.escapeHtml(asset.location || 'N/A')}</span>
                        </div>
                        <div class="detail-row">
                            <span class="detail-label">Purchase Date:</span>
                            <span class="detail-value">${asset.purchase_date ? new Date(asset.purchase_date).toLocaleDateString() : 'N/A'}</span>
                        </div>
                    </div>
                `;
            });
        }

        // Render users
        if (userResults.length > 0) {
            html += '<h4 style="margin-top: 1.5rem; color: #333;">Users Found</h4>';
            userResults.forEach(user => {
                html += `
                    <div class="item-details">
                        <div class="detail-row">
                            <span class="detail-label">Name:</span>
                            <span class="detail-value">${this.escapeHtml((user.firstname || '') + ' ' + (user.surname || ''))}</span>
                        </div>
                        <div class="detail-row">
                            <span class="detail-label">Email:</span>
                            <span class="detail-value">${this.escapeHtml(user.email || 'N/A')}</span>
                        </div>
                        <div class="detail-row">
                            <span class="detail-label">Username:</span>
                            <span class="detail-value">${this.escapeHtml(user.username || 'N/A')}</span>
                        </div>
                        <div class="detail-row">
                            <span class="detail-label">Role:</span>
                            <span class="detail-value">${this.escapeHtml(user.role || 'N/A')}</span>
                        </div>
                        <div class="detail-row">
                            <span class="detail-label">Status:</span>
                            <span class="detail-value"><span class="badge ${user.is_active ? 'success' : 'warning'}">${user.is_active ? 'Active' : 'Inactive'}</span></span>
                        </div>
                    </div>
                `;
            });
        }

        // Render transactions
        if (transactionResults.length > 0) {
            html += '<h4 style="margin-top: 1.5rem; color: #333;">Transactions Found</h4>';
            transactionResults.forEach(transaction => {
                html += `
                    <div class="item-details">
                        <div class="detail-row">
                            <span class="detail-label">Transaction ID:</span>
                            <span class="detail-value">${this.escapeHtml(transaction.id?.toString() || 'N/A')}</span>
                        </div>
                        <div class="detail-row">
                            <span class="detail-label">Asset Number:</span>
                            <span class="detail-value">${this.escapeHtml(transaction.asset_number || 'N/A')}</span>
                        </div>
                        <div class="detail-row">
                            <span class="detail-label">Action:</span>
                            <span class="detail-value">${this.escapeHtml(transaction.action || 'N/A')}</span>
                        </div>
                        <div class="detail-row">
                            <span class="detail-label">Performed By:</span>
                            <span class="detail-value">${this.escapeHtml(transaction.performed_by || 'N/A')}</span>
                        </div>
                        <div class="detail-row">
                            <span class="detail-label">Date:</span>
                            <span class="detail-value">${transaction.date ? new Date(transaction.date).toLocaleDateString() : 'N/A'}</span>
                        </div>
                        <div class="detail-row">
                            <span class="detail-label">Notes:</span>
                            <span class="detail-value">${this.escapeHtml(transaction.notes || 'N/A')}</span>
                        </div>
                    </div>
                `;
            });
        }

        resultsDiv.innerHTML = html;
    }

    // =================== ASSET REPORTS ===================
    generateAssetReport() {
        const statusFilter = document.getElementById('assetStatusFilter').value;
        const typeFilter = document.getElementById('assetTypeFilter').value;
        const locationFilter = document.getElementById('assetLocationFilter').value;
        const dateFrom = document.getElementById('assetDateFrom').value;
        const dateTo = document.getElementById('assetDateTo').value;

        let filtered = this.reportData.assets.filter(asset => {
            if (statusFilter && asset.status !== statusFilter) return false;
            if (typeFilter && asset.type !== typeFilter) return false;
            if (locationFilter && asset.location !== locationFilter) return false;
            
            if (dateFrom) {
                const assetDate = new Date(asset.purchase_date);
                if (assetDate < new Date(dateFrom)) return false;
            }
            
            if (dateTo) {
                const assetDate = new Date(asset.purchase_date);
                if (assetDate > new Date(dateTo)) return false;
            }
            
            return true;
        });

        // Generate summary
        const summary = {
            total: filtered.length,
            available: filtered.filter(a => a.status === 'available').length,
            checkedOut: filtered.filter(a => a.status === 'checked_out').length,
            issued: filtered.filter(a => a.status === 'issued').length,
            maintenance: filtered.filter(a => a.status === 'maintenance').length
        };

        // Render summary
        document.getElementById('assetReportSummary').innerHTML = `
            <div class="report-summary">
                <div class="summary-card">
                    <span class="summary-value">${summary.total}</span>
                    <span class="summary-label">Total Assets</span>
                </div>
                <div class="summary-card">
                    <span class="summary-value">${summary.available}</span>
                    <span class="summary-label">Available</span>
                </div>
                <div class="summary-card">
                    <span class="summary-value">${summary.checkedOut}</span>
                    <span class="summary-label">Checked Out</span>
                </div>
                <div class="summary-card">
                    <span class="summary-value">${summary.issued}</span>
                    <span class="summary-label">Issued</span>
                </div>
                <div class="summary-card">
                    <span class="summary-value">${summary.maintenance}</span>
                    <span class="summary-label">Maintenance</span>
                </div>
            </div>
        `;

        // Render table
        if (filtered.length === 0) {
            document.getElementById('assetReportTable').innerHTML = '<p style="text-align: center; color: #999; padding: 2rem;">No assets found matching the criteria.</p>';
            return;
        }

        let tableHTML = `
            <table class="report-table">
                <thead>
                    <tr>
                        <th>Asset Number</th>
                        <th>Type</th>
                        <th>Brand/Model</th>
                        <th>Serial Number</th>
                        <th>Status</th>
                        <th>Location</th>
                        <th>Purchase Date</th>
                    </tr>
                </thead>
                <tbody>
        `;

        filtered.forEach(asset => {
            tableHTML += `
                <tr>
                    <td>${this.escapeHtml(asset.asset_number || 'N/A')}</td>
                    <td>${this.escapeHtml(asset.type || 'N/A')}</td>
                    <td>${this.escapeHtml(asset.brand || 'N/A')} / ${this.escapeHtml(asset.model || 'N/A')}</td>
                    <td>${this.escapeHtml(asset.serial_number || 'N/A')}</td>
                    <td><span class="badge ${asset.status === 'available' ? 'success' : 'warning'}">${this.escapeHtml(asset.status || 'N/A')}</span></td>
                    <td>${this.escapeHtml(asset.location || 'N/A')}</td>
                    <td>${asset.purchase_date ? new Date(asset.purchase_date).toLocaleDateString() : 'N/A'}</td>
                </tr>
            `;
        });

        tableHTML += '</tbody></table>';
        document.getElementById('assetReportTable').innerHTML = tableHTML;
    }

    // =================== TRANSACTION REPORTS ===================
    generateTransactionReport() {
        const actionFilter = document.getElementById('transactionActionFilter').value;
        const userFilter = document.getElementById('transactionUserFilter').value;
        const dateFrom = document.getElementById('transactionDateFrom').value;
        const dateTo = document.getElementById('transactionDateTo').value;

        let filtered = this.reportData.transactions.filter(transaction => {
            if (actionFilter && transaction.action !== actionFilter) return false;
            if (userFilter && transaction.performed_by !== userFilter) return false;
            
            if (dateFrom) {
                const transDate = new Date(transaction.date);
                if (transDate < new Date(dateFrom)) return false;
            }
            
            if (dateTo) {
                const transDate = new Date(transaction.date);
                if (transDate > new Date(dateTo)) return false;
            }
            
            return true;
        });

        // Generate summary
        const summary = {
            total: filtered.length,
            checkIn: filtered.filter(t => t.action === 'in').length,
            checkOut: filtered.filter(t => t.action === 'out').length,
            issue: filtered.filter(t => t.action === 'issue').length,
            return: filtered.filter(t => t.action === 'return').length
        };

        // Render summary
        document.getElementById('transactionReportSummary').innerHTML = `
            <div class="report-summary">
                <div class="summary-card">
                    <span class="summary-value">${summary.total}</span>
                    <span class="summary-label">Total Transactions</span>
                </div>
                <div class="summary-card">
                    <span class="summary-value">${summary.checkIn}</span>
                    <span class="summary-label">Check In</span>
                </div>
                <div class="summary-card">
                    <span class="summary-value">${summary.checkOut}</span>
                    <span class="summary-label">Check Out</span>
                </div>
                <div class="summary-card">
                    <span class="summary-value">${summary.issue}</span>
                    <span class="summary-label">Issue</span>
                </div>
                <div class="summary-card">
                    <span class="summary-value">${summary.return}</span>
                    <span class="summary-label">Return</span>
                </div>
            </div>
        `;

        // Render table
        if (filtered.length === 0) {
            document.getElementById('transactionReportTable').innerHTML = '<p style="text-align: center; color: #999; padding: 2rem;">No transactions found matching the criteria.</p>';
            return;
        }

        let tableHTML = `
            <table class="report-table">
                <thead>
                    <tr>
                        <th>ID</th>
                        <th>Asset Number</th>
                        <th>Action</th>
                        <th>Performed By</th>
                        <th>Date</th>
                        <th>Notes</th>
                    </tr>
                </thead>
                <tbody>
        `;

        filtered.forEach(transaction => {
            tableHTML += `
                <tr>
                    <td>${this.escapeHtml(transaction.id?.toString() || 'N/A')}</td>
                    <td>${this.escapeHtml(transaction.asset_number || 'N/A')}</td>
                    <td><span class="badge ${transaction.action === 'in' ? 'success' : 'warning'}">${this.escapeHtml(transaction.action || 'N/A')}</span></td>
                    <td>${this.escapeHtml(transaction.performed_by || 'N/A')}</td>
                    <td>${transaction.date ? new Date(transaction.date).toLocaleDateString() : 'N/A'}</td>
                    <td>${this.escapeHtml(transaction.notes || 'N/A')}</td>
                </tr>
            `;
        });

        tableHTML += '</tbody></table>';
        document.getElementById('transactionReportTable').innerHTML = tableHTML;
    }

    // =================== USER REPORTS ===================
    generateUserReport() {
        const roleFilter = document.getElementById('userRoleFilter').value;
        const statusFilter = document.getElementById('userStatusFilter').value;
        const dateFrom = document.getElementById('userDateFrom').value;
        const dateTo = document.getElementById('userDateTo').value;

        let filtered = this.reportData.users.filter(user => {
            if (roleFilter && user.role !== roleFilter) return false;
            if (statusFilter && user.is_active?.toString() !== statusFilter) return false;
            
            if (dateFrom && user.created_at) {
                const userDate = new Date(user.created_at);
                if (userDate < new Date(dateFrom)) return false;
            }
            
            if (dateTo && user.created_at) {
                const userDate = new Date(user.created_at);
                if (userDate > new Date(dateTo)) return false;
            }
            
            return true;
        });

        // Generate summary
        const summary = {
            total: filtered.length,
            active: filtered.filter(u => u.is_active).length,
            inactive: filtered.filter(u => !u.is_active).length,
            admins: filtered.filter(u => u.role === 'admin').length,
            users: filtered.filter(u => u.role === 'user').length
        };

        // Render summary
        document.getElementById('userReportSummary').innerHTML = `
            <div class="report-summary">
                <div class="summary-card">
                    <span class="summary-value">${summary.total}</span>
                    <span class="summary-label">Total Users</span>
                </div>
                <div class="summary-card">
                    <span class="summary-value">${summary.active}</span>
                    <span class="summary-label">Active</span>
                </div>
                <div class="summary-card">
                    <span class="summary-value">${summary.inactive}</span>
                    <span class="summary-label">Inactive</span>
                </div>
                <div class="summary-card">
                    <span class="summary-value">${summary.admins}</span>
                    <span class="summary-label">Admins</span>
                </div>
                <div class="summary-card">
                    <span class="summary-value">${summary.users}</span>
                    <span class="summary-label">Regular Users</span>
                </div>
            </div>
        `;

        // Render table
        if (filtered.length === 0) {
            document.getElementById('userReportTable').innerHTML = '<p style="text-align: center; color: #999; padding: 2rem;">No users found matching the criteria.</p>';
            return;
        }

        let tableHTML = `
            <table class="report-table">
                <thead>
                    <tr>
                        <th>Name</th>
                        <th>Email</th>
                        <th>Username</th>
                        <th>Role</th>
                        <th>Status</th>
                        <th>Created Date</th>
                    </tr>
                </thead>
                <tbody>
        `;

        filtered.forEach(user => {
            tableHTML += `
                <tr>
                    <td>${this.escapeHtml((user.firstname || '') + ' ' + (user.surname || ''))}</td>
                    <td>${this.escapeHtml(user.email || 'N/A')}</td>
                    <td>${this.escapeHtml(user.username || 'N/A')}</td>
                    <td>${this.escapeHtml(user.role || 'N/A')}</td>
                    <td><span class="badge ${user.is_active ? 'success' : 'warning'}">${user.is_active ? 'Active' : 'Inactive'}</span></td>
                    <td>${user.created_at ? new Date(user.created_at).toLocaleDateString() : 'N/A'}</td>
                </tr>
            `;
        });

        tableHTML += '</tbody></table>';
        document.getElementById('userReportTable').innerHTML = tableHTML;
    }

    // =================== HELPDESK REPORTS ===================
    generateHelpdeskReport() {
        const statusFilter = document.getElementById('ticketStatusFilter').value;
        const priorityFilter = document.getElementById('ticketPriorityFilter').value;
        const dateFrom = document.getElementById('ticketDateFrom').value;
        const dateTo = document.getElementById('ticketDateTo').value;

        let filtered = this.reportData.helpdesk.filter(ticket => {
            if (statusFilter && ticket.status !== statusFilter) return false;
            if (priorityFilter && ticket.priority !== priorityFilter) return false;
            
            if (dateFrom) {
                const ticketDate = new Date(ticket.created_at);
                if (ticketDate < new Date(dateFrom)) return false;
            }
            
            if (dateTo) {
                const ticketDate = new Date(ticket.created_at);
                if (ticketDate > new Date(dateTo)) return false;
            }
            
            return true;
        });

        // Generate summary
        const summary = {
            total: filtered.length,
            open: filtered.filter(t => t.status === 'open').length,
            inProgress: filtered.filter(t => t.status === 'in_progress').length,
            resolved: filtered.filter(t => t.status === 'resolved').length,
            urgent: filtered.filter(t => t.priority === 'urgent').length
        };

        // Render summary
        document.getElementById('helpdeskReportSummary').innerHTML = `
            <div class="report-summary">
                <div class="summary-card">
                    <span class="summary-value">${summary.total}</span>
                    <span class="summary-label">Total Tickets</span>
                </div>
                <div class="summary-card">
                    <span class="summary-value">${summary.open}</span>
                    <span class="summary-label">Open</span>
                </div>
                <div class="summary-card">
                    <span class="summary-value">${summary.inProgress}</span>
                    <span class="summary-label">In Progress</span>
                </div>
                <div class="summary-card">
                    <span class="summary-value">${summary.resolved}</span>
                    <span class="summary-label">Resolved</span>
                </div>
                <div class="summary-card">
                    <span class="summary-value">${summary.urgent}</span>
                    <span class="summary-label">Urgent</span>
                </div>
            </div>
        `;

        // Render table
        if (filtered.length === 0) {
            document.getElementById('helpdeskReportTable').innerHTML = '<p style="text-align: center; color: #999; padding: 2rem;">No tickets found matching the criteria.</p>';
            return;
        }

        let tableHTML = `
            <table class="report-table">
                <thead>
                    <tr>
                        <th>Ticket Number</th>
                        <th>Subject</th>
                        <th>Status</th>
                        <th>Priority</th>
                        <th>Category</th>
                        <th>Created Date</th>
                    </tr>
                </thead>
                <tbody>
        `;

        filtered.forEach(ticket => {
            tableHTML += `
                <tr>
                    <td>${this.escapeHtml(ticket.ticket_number || 'N/A')}</td>
                    <td>${this.escapeHtml(ticket.subject || 'N/A')}</td>
                    <td><span class="badge ${ticket.status === 'resolved' ? 'success' : 'warning'}">${this.escapeHtml(ticket.status || 'N/A')}</span></td>
                    <td><span class="badge ${ticket.priority === 'urgent' ? 'warning' : 'success'}">${this.escapeHtml(ticket.priority || 'N/A')}</span></td>
                    <td>${this.escapeHtml(ticket.category || 'N/A')}</td>
                    <td>${ticket.created_at ? new Date(ticket.created_at).toLocaleDateString() : 'N/A'}</td>
                </tr>
            `;
        });

        tableHTML += '</tbody></table>';
        document.getElementById('helpdeskReportTable').innerHTML = tableHTML;
    }

    // =================== EXPORT FUNCTIONS ===================
    getAssetReportData() {
        const statusFilter = document.getElementById('assetStatusFilter').value;
        const typeFilter = document.getElementById('assetTypeFilter').value;
        const locationFilter = document.getElementById('assetLocationFilter').value;
        
        return this.reportData.assets.filter(asset => {
            if (statusFilter && asset.status !== statusFilter) return false;
            if (typeFilter && asset.type !== typeFilter) return false;
            if (locationFilter && asset.location !== locationFilter) return false;
            return true;
        }).map(asset => ({
            'Asset Number': asset.asset_number || 'N/A',
            'Type': asset.type || 'N/A',
            'Brand': asset.brand || 'N/A',
            'Model': asset.model || 'N/A',
            'Serial Number': asset.serial_number || 'N/A',
            'Status': asset.status || 'N/A',
            'Location': asset.location || 'N/A',
            'Purchase Date': asset.purchase_date || 'N/A'
        }));
    }

    getTransactionReportData() {
        const actionFilter = document.getElementById('transactionActionFilter').value;
        
        return this.reportData.transactions.filter(transaction => {
            if (actionFilter && transaction.action !== actionFilter) return false;
            return true;
        }).map(transaction => ({
            'ID': transaction.id || 'N/A',
            'Asset Number': transaction.asset_number || 'N/A',
            'Action': transaction.action || 'N/A',
            'Performed By': transaction.performed_by || 'N/A',
            'Date': transaction.date || 'N/A',
            'Notes': transaction.notes || 'N/A'
        }));
    }

    getUserReportData() {
        const roleFilter = document.getElementById('userRoleFilter').value;
        
        return this.reportData.users.filter(user => {
            if (roleFilter && user.role !== roleFilter) return false;
            return true;
        }).map(user => ({
            'Name': (user.firstname || '') + ' ' + (user.surname || ''),
            'Email': user.email || 'N/A',
            'Username': user.username || 'N/A',
            'Role': user.role || 'N/A',
            'Status': user.is_active ? 'Active' : 'Inactive',
            'Created Date': user.created_at || 'N/A'
        }));
    }

    getHelpdeskReportData() {
        const statusFilter = document.getElementById('ticketStatusFilter').value;
        
        return this.reportData.helpdesk.filter(ticket => {
            if (statusFilter && ticket.status !== statusFilter) return false;
            return true;
        }).map(ticket => ({
            'Ticket Number': ticket.ticket_number || 'N/A',
            'Subject': ticket.subject || 'N/A',
            'Status': ticket.status || 'N/A',
            'Priority': ticket.priority || 'N/A',
            'Category': ticket.category || 'N/A',
            'Created Date': ticket.created_at || 'N/A'
        }));
    }

    getSingleItemReportData() {
        return this.reportData.singleItem;
    }

    // =================== UTILITIES ===================
    escapeHtml(text) {
        const map = {
            '&': '&amp;',
            '<': '&lt;',
            '>': '&gt;',
            '"': '&quot;',
            "'": '&#039;'
        };
        return String(text).replace(/[&<>"']/g, m => map[m]);
    }
}

// Initialize the app
let reportsApp;
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        reportsApp = new ReportsApp();
        window.app = reportsApp; // Make available globally for export functions
    });
} else {
    reportsApp = new ReportsApp();
    window.app = reportsApp;
}

// Global functions called by HTML
function searchSingleItem() {
    if (window.app) {
        window.app.searchSingleItem();
    }
}

function generateAssetReport() {
    if (window.app) {
        window.app.generateAssetReport();
    }
}

function generateTransactionReport() {
    if (window.app) {
        window.app.generateTransactionReport();
    }
}

function generateUserReport() {
    if (window.app) {
        window.app.generateUserReport();
    }
}

function generateHelpdeskReport() {
    if (window.app) {
        window.app.generateHelpdeskReport();
    }
}
