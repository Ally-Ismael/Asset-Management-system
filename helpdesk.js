// Help Desk System - Integrated with Asset Management System
class HelpDeskSystem {
    constructor() {
        this.tickets = JSON.parse(localStorage.getItem('helpdesk_tickets')) || [];
        this.currentUser = JSON.parse(localStorage.getItem('currentUser')) || null;
        this.ticketIdCounter = parseInt(localStorage.getItem('helpdesk_ticket_counter')) || 1;

        // Check if user has access
        if (!this.currentUser || this.currentUser.username !== 'louwS@namwater.com.na') {
            alert('Access denied. Only authorized personnel can access the Help Desk.');
            window.location.href = 'dashboard.html';
            return;
        }

        this.init();
    }

    init() {
        this.updateUserDisplay();
        this.updateDashboard();
        this.renderTickets();
        this.renderUserTickets();
        this.updateReports();
    }

    // Check user access
    hasAccess() {
        return this.currentUser && this.currentUser.username === 'louwS@namwater.com.na';
    }

    // User display
    updateUserDisplay() {
        const userElement = document.getElementById('current-user');
        if (userElement && this.currentUser) {
            userElement.textContent = this.currentUser.firstname + ' ' + this.currentUser.surname;
        }
    }

    // Logout function
    logout() {
        localStorage.removeItem('currentUser');
        window.location.href = 'index.html';
    }

    // View Management
    showView(viewId) {
        // Hide all views
        document.querySelectorAll('.view').forEach(view => {
            view.classList.remove('active');
        });

        // Remove active class from sidebar items
        document.querySelectorAll('.sidebar-item').forEach(item => {
            item.classList.remove('active');
        });

        // Show selected view
        document.getElementById(viewId).classList.add('active');

        // Add active class to clicked sidebar item
        event.target.classList.add('active');

        // Update content if needed
        if (viewId === 'tickets') {
            this.renderTickets();
        } else if (viewId === 'my-tickets') {
            this.renderUserTickets();
        } else if (viewId === 'dashboard') {
            this.updateDashboard();
        } else if (viewId === 'reports') {
            this.updateReports();
        }
    }

    // Ticket Management
    submitTicket(event) {
        event.preventDefault();

        const ticket = {
            id: `TK-${String(this.ticketIdCounter).padStart(3, '0')}`,
            title: document.getElementById('ticket-title').value,
            description: document.getElementById('ticket-description').value,
            category: document.getElementById('ticket-category').value,
            priority: document.getElementById('ticket-priority').value,
            status: 'open',
            user: this.currentUser.firstname + ' ' + this.currentUser.surname,
            assignee: 'Unassigned',
            location: document.getElementById('ticket-location').value,
            created: new Date(),
            updated: new Date(),
            comments: []
        };

        this.tickets.unshift(ticket);
        this.ticketIdCounter++;
        this.saveData();

        // Reset form
        document.getElementById('ticket-form').reset();

        // Show success message
        alert('Ticket submitted successfully! ID: ' + ticket.id);

        // Update views
        this.updateDashboard();
        this.renderTickets();
        this.renderUserTickets();
        this.updateReports();

        // Switch to tickets view
        this.showView('tickets');
    }

    // Data persistence
    saveData() {
        localStorage.setItem('helpdesk_tickets', JSON.stringify(this.tickets));
        localStorage.setItem('helpdesk_ticket_counter', this.ticketIdCounter.toString());
    }

    // Render functions
    renderTickets() {
        const container = document.getElementById('tickets-list');
        const filteredTickets = this.getFilteredTickets();

        if (filteredTickets.length === 0) {
            container.innerHTML = '<p style="text-align: center; color: #666; padding: 40px;">No tickets found.</p>';
            return;
        }

        container.innerHTML = filteredTickets.map(ticket => `
            <div class="ticket-card priority-${ticket.priority}" onclick="app.openTicketModal('${ticket.id}')">
                <div class="ticket-header">
                    <span class="ticket-id">${ticket.id}</span>
                    <span class="ticket-status status-${ticket.status}">${ticket.status.replace('-', ' ')}</span>
                </div>
                <h4 style="margin-bottom: 10px; color: #333;">${ticket.title}</h4>
                <p style="color: #666; margin-bottom: 15px; line-height: 1.4;">
                    ${ticket.description.length > 100 ? ticket.description.substring(0, 100) + '...' : ticket.description}
                </p>
                <div style="display: flex; justify-content: space-between; align-items: center; font-size: 14px; color: #666;">
                    <span>👤 ${ticket.user}</span>
                    <span>📂 ${ticket.category}</span>
                    <span>⚡ ${ticket.priority}</span>
                    <span>📅 ${ticket.created.toLocaleDateString()}</span>
                </div>
            </div>
        `).join('');
    }

    renderUserTickets() {
        const container = document.getElementById('user-tickets-list');
        const userTickets = this.tickets.filter(ticket => ticket.user === (this.currentUser.firstname + ' ' + this.currentUser.surname));

        if (userTickets.length === 0) {
            container.innerHTML = '<p style="text-align: center; color: #666; padding: 40px;">No tickets found.</p>';
            return;
        }

        container.innerHTML = userTickets.map(ticket => `
            <div class="ticket-card priority-${ticket.priority}" onclick="app.openTicketModal('${ticket.id}')">
                <div class="ticket-header">
                    <span class="ticket-id">${ticket.id}</span>
                    <span class="ticket-status status-${ticket.status}">${ticket.status.replace('-', ' ')}</span>
                </div>
                <h4 style="margin-bottom: 10px; color: #333;">${ticket.title}</h4>
                <p style="color: #666; margin-bottom: 15px; line-height: 1.4;">
                    ${ticket.description.length > 100 ? ticket.description.substring(0, 100) + '...' : ticket.description}
                </p>
                <div style="display: flex; justify-content: space-between; align-items: center; font-size: 14px; color: #666;">
                    <span>📂 ${ticket.category}</span>
                    <span>⚡ ${ticket.priority}</span>
                    <span>📅 ${ticket.created.toLocaleDateString()}</span>
                </div>
            </div>
        `).join('');
    }

    // Filtering
    getFilteredTickets() {
        const statusFilter = document.getElementById('status-filter')?.value || '';
        const priorityFilter = document.getElementById('priority-filter')?.value || '';
        const categoryFilter = document.getElementById('category-filter')?.value || '';

        return this.tickets.filter(ticket => {
            return (!statusFilter || ticket.status === statusFilter) &&
                   (!priorityFilter || ticket.priority === priorityFilter) &&
                   (!categoryFilter || ticket.category === categoryFilter);
        });
    }

    filterTickets() {
        this.renderTickets();
    }

    // Dashboard updates
    updateDashboard() {
        const totalTickets = this.tickets.length;
        const openTickets = this.tickets.filter(t => t.status === 'open').length;
        const inProgressTickets = this.tickets.filter(t => t.status === 'in-progress').length;
        const resolvedTickets = this.tickets.filter(t => t.status === 'resolved').length;

        document.getElementById('total-tickets').textContent = totalTickets;
        document.getElementById('open-tickets').textContent = openTickets;
        document.getElementById('in-progress-tickets').textContent = inProgressTickets;
        document.getElementById('resolved-tickets').textContent = resolvedTickets;

        // Recent tickets
        const recentTickets = this.tickets.slice(0, 5);
        const recentContainer = document.getElementById('recent-tickets');

        if (recentTickets.length === 0) {
            recentContainer.innerHTML = '<p>No recent tickets</p>';
        } else {
            recentContainer.innerHTML = recentTickets.map(ticket => `
                <div class="ticket-card priority-${ticket.priority}" onclick="app.openTicketModal('${ticket.id}')">
                    <div class="ticket-header">
                        <span class="ticket-id">${ticket.id}</span>
                        <span class="ticket-status status-${ticket.status}">${ticket.status.replace('-', ' ')}</span>
                    </div>
                    <h4 style="margin-bottom: 10px; color: #333;">${ticket.title}</h4>
                    <p style="color: #666; margin-bottom: 15px; line-height: 1.4;">
                        ${ticket.description.length > 100 ? ticket.description.substring(0, 100) + '...' : ticket.description}
                    </p>
                    <div style="display: flex; justify-content: space-between; align-items: center; font-size: 14px; color: #666;">
                        <span>👤 ${ticket.user}</span>
                        <span>📅 ${ticket.created.toLocaleDateString()}</span>
                    </div>
                </div>
            `).join('');
        }
    }

    // Reports
    updateReports() {
        const statusCounts = {
            open: this.tickets.filter(t => t.status === 'open').length,
            'in-progress': this.tickets.filter(t => t.status === 'in-progress').length,
            resolved: this.tickets.filter(t => t.status === 'resolved').length,
            closed: this.tickets.filter(t => t.status === 'closed').length
        };

        const priorityCounts = {
            high: this.tickets.filter(t => t.priority === 'high').length,
            medium: this.tickets.filter(t => t.priority === 'medium').length,
            low: this.tickets.filter(t => t.priority === 'low').length
        };

        const categoryCounts = {
            hardware: this.tickets.filter(t => t.category === 'hardware').length,
            software: this.tickets.filter(t => t.category === 'software').length,
            network: this.tickets.filter(t => t.category === 'network').length,
            security: this.tickets.filter(t => t.category === 'security').length,
            other: this.tickets.filter(t => t.category === 'other').length
        };

        // Update status report
        document.getElementById('report-open').textContent = statusCounts.open;
        document.getElementById('report-progress').textContent = statusCounts['in-progress'];
        document.getElementById('report-resolved').textContent = statusCounts.resolved;
        document.getElementById('report-closed').textContent = statusCounts.closed;

        // Update priority report
        document.getElementById('report-high').textContent = priorityCounts.high;
        document.getElementById('report-medium').textContent = priorityCounts.medium;
        document.getElementById('report-low').textContent = priorityCounts.low;

        // Update category report
        document.getElementById('report-hardware').textContent = categoryCounts.hardware;
        document.getElementById('report-software').textContent = categoryCounts.software;
        document.getElementById('report-network').textContent = categoryCounts.network;
        document.getElementById('report-security').textContent = categoryCounts.security;
        document.getElementById('report-other').textContent = categoryCounts.other;
    }

    // Modal functions
    openTicketModal(ticketId) {
        const ticket = this.tickets.find(t => t.id === ticketId);
        if (!ticket) return;

        document.getElementById('modal-ticket-title').textContent = `Ticket ${ticket.id}: ${ticket.title}`;

        const modalBody = document.getElementById('modal-body');
        modalBody.innerHTML = `
            <div style="margin-bottom: 20px;">
                <strong>Status:</strong> <span class="ticket-status status-${ticket.status}">${ticket.status.replace('-', ' ')}</span>
                <strong>Priority:</strong> ${ticket.priority}
                <strong>Category:</strong> ${ticket.category}
            </div>
            <div style="margin-bottom: 20px;">
                <strong>User:</strong> ${ticket.user}<br>
                <strong>Assignee:</strong> ${ticket.assignee}<br>
                <strong>Location:</strong> ${ticket.location || 'Not specified'}<br>
                <strong>Created:</strong> ${ticket.created.toLocaleString()}<br>
                <strong>Updated:</strong> ${ticket.updated.toLocaleString()}
            </div>
            <div style="margin-bottom: 20px;">
                <strong>Description:</strong><br>
                <p style="background: #f8f9fa; padding: 15px; border-radius: 8px; margin-top: 10px;">${ticket.description}</p>
            </div>
            <div class="comments-section">
                <h4>Comments</h4>
                ${ticket.comments.length === 0 ? '<p>No comments yet.</p>' : ticket.comments.map(comment => `
                    <div class="comment">
                        <div class="comment-header">
                            <span class="comment-author">${comment.author}</span>
                            <span>${comment.timestamp.toLocaleString()}</span>
                        </div>
                        <p>${comment.message}</p>
                    </div>
                `).join('')}
            </div>
        `;

        document.getElementById('ticket-modal').classList.add('active');
    }

    closeModal() {
        document.getElementById('ticket-modal').classList.remove('active');
    }
}

// Global functions for HTML onclick handlers
function showView(viewId) {
    if (window.helpDeskApp) {
        window.helpDeskApp.showView(viewId);
    }
}

function submitTicket(event) {
    if (window.helpDeskApp) {
        window.helpDeskApp.submitTicket(event);
    }
}

function filterTickets() {
    if (window.helpDeskApp) {
        window.helpDeskApp.filterTickets();
    }
}

function openTicketModal(ticketId) {
    if (window.helpDeskApp) {
        window.helpDeskApp.openTicketModal(ticketId);
    }
}

function closeModal() {
    if (window.helpDeskApp) {
        window.helpDeskApp.closeModal();
    }
}

function logout() {
    if (window.helpDeskApp) {
        window.helpDeskApp.logout();
    }
}

function showDashboard() {
    document.getElementById('content').innerHTML = `
        <h2>Dashboard</h2>
        <p>Welcome to your dashboard. Here you can see an overview of your helpdesk activities.</p>
    `;
}

function showAllTickets() {
    document.getElementById('content').innerHTML = `
        <h2>All Tickets</h2>
        <p>List of all tickets will be displayed here.</p>
    `;
}

function showNewTicket() {
    document.getElementById('content').innerHTML = `
        <h2>New Ticket</h2>
        <form>
            <label>Subject:<br>
                <input type="text" name="subject" required>
            </label><br><br>
            <label>Description:<br>
                <textarea name="description" rows="4" required></textarea>
            </label><br><br>
            <button type="submit">Submit Ticket</button>
        </form>
    `;
}

function showMyTickets() {
    document.getElementById('content').innerHTML = `
        <h2>My Tickets</h2>
        <p>Your submitted tickets will be shown here.</p>
    `;
}

function showReports() {
    document.getElementById('content').innerHTML = `
        <h2>Reports</h2>
        <p>Reports and analytics will be displayed here.</p>
    `;
}

// Optionally, show dashboard by default
window.onload = showDashboard;

// Initialize the help desk application
const helpDeskApp = new HelpDeskSystem();
window.helpDeskApp = helpDeskApp;
