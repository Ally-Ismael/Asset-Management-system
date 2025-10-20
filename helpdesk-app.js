// Helpdesk Application Logic
class HelpdeskApp {
    constructor() {
        this.currentUser = JSON.parse(localStorage.getItem('currentUser') || 'null');
        this.tickets = [];
        this.users = [];
        this.currentTicket = null;
        this.apiBase = 'http://localhost:3000/api';
        
        this.init();
    }

    init() {
        if (!this.currentUser) {
            window.location.href = 'login.html';
            return;
        }

        // Display current user
        const displayName = this.currentUser.firstname && this.currentUser.surname 
            ? `${this.currentUser.firstname} ${this.currentUser.surname}` 
            : this.currentUser.username;
        
        const userNameElement = document.getElementById('currentUserName');
        if (userNameElement) {
            userNameElement.textContent = displayName;
        }
        
        // Set welcome message
        const welcomeUserName = document.getElementById('welcomeUserName');
        if (welcomeUserName) {
            const firstName = this.currentUser.firstname || this.currentUser.username.split('@')[0];
            welcomeUserName.textContent = firstName;
        }

        // Set up event listeners
        this.setupEventListeners();

        // Load data
        this.loadTickets();
        this.loadUsers();
    }

    setupEventListeners() {
        // New ticket button
        const newTicketBtn = document.getElementById('newTicketBtn');
        if (newTicketBtn) {
            newTicketBtn.addEventListener('click', () => this.openNewTicketModal());
        }

        // New ticket form
        const newTicketForm = document.getElementById('newTicketForm');
        if (newTicketForm) {
            newTicketForm.addEventListener('submit', (e) => this.handleNewTicket(e));
        }

        // Filters
        document.getElementById('filterStatus')?.addEventListener('change', () => this.filterTickets());
        document.getElementById('filterPriority')?.addEventListener('change', () => this.filterTickets());
        document.getElementById('filterCategory')?.addEventListener('change', () => this.filterTickets());
        document.getElementById('filterSearch')?.addEventListener('input', () => this.filterTickets());
    }

    async loadTickets() {
        try {
            const response = await fetch(`${this.apiBase}/helpdesk/tickets`);
            if (!response.ok) {
                throw new Error('Failed to load tickets');
            }
            let allTickets = await response.json();
            
            // Filter tickets based on user role
            if (this.currentUser.username === 'louwS@namwater.com.na') {
                // Shadie sees ALL tickets
                this.tickets = allTickets;
            } else if (['tjivikuaM@namwater.com.na', 'shihepoV@namwater.com.na', 'AssetmanagementAD'].includes(this.currentUser.username)) {
                // IT staff see only tickets assigned to them
                this.tickets = allTickets.filter(t => t.assigned_to === this.currentUser.id);
            } else {
                // Regular users see only their own tickets
                this.tickets = allTickets.filter(t => t.created_by === this.currentUser.id);
            }
            
            this.renderTickets();
            this.updateStatistics();
        } catch (error) {
            console.error('Error loading tickets:', error);
            this.showNotification('Failed to load tickets', 'error');
        }
    }

    async loadUsers() {
        try {
            const response = await fetch(`${this.apiBase}/users`);
            if (!response.ok) {
                throw new Error('Failed to load users');
            }
            this.users = await response.json();
        } catch (error) {
            console.error('Error loading users:', error);
        }
    }

    filterTickets() {
        const statusFilter = document.getElementById('filterStatus').value;
        const priorityFilter = document.getElementById('filterPriority').value;
        const categoryFilter = document.getElementById('filterCategory').value;
        const searchFilter = document.getElementById('filterSearch').value.toLowerCase();

        const filtered = this.tickets.filter(ticket => {
            const matchesStatus = !statusFilter || ticket.status === statusFilter;
            const matchesPriority = !priorityFilter || ticket.priority === priorityFilter;
            const matchesCategory = !categoryFilter || ticket.category === categoryFilter;
            const matchesSearch = !searchFilter || 
                ticket.subject.toLowerCase().includes(searchFilter) ||
                ticket.description.toLowerCase().includes(searchFilter) ||
                ticket.ticket_number.toLowerCase().includes(searchFilter);

            return matchesStatus && matchesPriority && matchesCategory && matchesSearch;
        });

        this.renderTickets(filtered);
    }

    renderTickets(ticketsToRender = null) {
        const ticketsList = document.getElementById('ticketsList');
        const tickets = ticketsToRender || this.tickets;

        if (tickets.length === 0) {
            ticketsList.innerHTML = `
                <div class="no-tickets">
                    <h3>No tickets found</h3>
                    <p>Create a new ticket to get started</p>
                </div>
            `;
            return;
        }

        ticketsList.innerHTML = tickets.map(ticket => this.renderTicketCard(ticket)).join('');

        // Add click handlers
        tickets.forEach(ticket => {
            const card = document.querySelector(`[data-ticket-id="${ticket.id}"]`);
            if (card) {
                card.addEventListener('click', () => this.openTicketDetails(ticket.id));
            }
        });
    }

    renderTicketCard(ticket) {
        const createdDate = new Date(ticket.created_at).toLocaleDateString();
        const creator = this.getUserName(ticket.created_by);
        const assignee = ticket.assigned_to ? this.getUserName(ticket.assigned_to) : 'Unassigned';
        
        // Truncate description
        const description = ticket.description.length > 150 
            ? ticket.description.substring(0, 150) + '...' 
            : ticket.description;

        return `
            <div class="ticket-card priority-${ticket.priority}" data-ticket-id="${ticket.id}">
                <div class="ticket-header">
                    <span class="ticket-number">${ticket.ticket_number}</span>
                    <div class="ticket-badges">
                        <span class="badge status-${ticket.status}">${this.formatStatus(ticket.status)}</span>
                        <span class="badge priority-${ticket.priority}">${ticket.priority.toUpperCase()}</span>
                    </div>
                </div>
                <div class="ticket-subject">${this.escapeHtml(ticket.subject)}</div>
                <div class="ticket-description">${this.escapeHtml(description)}</div>
                <div class="ticket-meta">
                    <span>👤 ${this.escapeHtml(creator)}</span>
                    <span>📂 ${this.escapeHtml(ticket.category || 'N/A')}</span>
                    <span>👨‍💼 ${this.escapeHtml(assignee)}</span>
                    <span>📅 ${createdDate}</span>
                </div>
            </div>
        `;
    }

    updateStatistics() {
        const total = this.tickets.length;
        const open = this.tickets.filter(t => t.status === 'open').length;
        const inProgress = this.tickets.filter(t => t.status === 'in_progress').length;
        const resolved = this.tickets.filter(t => t.status === 'resolved').length;

        document.getElementById('statTotal').textContent = total;
        document.getElementById('statOpen').textContent = open;
        document.getElementById('statInProgress').textContent = inProgress;
        document.getElementById('statResolved').textContent = resolved;
    }

    openNewTicketModal() {
        document.getElementById('newTicketModal').classList.add('active');
    }

    async handleNewTicket(e) {
        e.preventDefault();
        
        const formData = new FormData(e.target);
        const ticketNumber = `TK-${Date.now().toString().slice(-8)}`;
        
        const ticketData = {
            ticket_number: ticketNumber,
            subject: formData.get('subject'),
            description: formData.get('description'),
            priority: formData.get('priority'),
            category: formData.get('category'),
            subcategory: formData.get('subcategory') || null,
            status: 'open',
            created_by: this.currentUser.id,
            assigned_to: null
        };

        try {
            const response = await fetch(`${this.apiBase}/helpdesk/tickets`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(ticketData)
            });

            if (!response.ok) {
                throw new Error('Failed to create ticket');
            }

            this.showNotification(`Ticket ${ticketNumber} created successfully!`, 'success');
            this.closeNewTicketModal();
            e.target.reset();
            await this.loadTickets();
        } catch (error) {
            console.error('Error creating ticket:', error);
            this.showNotification('Failed to create ticket', 'error');
        }
    }

    async openTicketDetails(ticketId) {
        try {
            const ticket = this.tickets.find(t => t.id === ticketId);
            if (!ticket) return;

            this.currentTicket = ticket;

            // Load comments
            const commentsResponse = await fetch(`${this.apiBase}/helpdesk/comments/${ticketId}`);
            const comments = commentsResponse.ok ? await commentsResponse.json() : [];

            this.renderTicketDetails(ticket, comments);
            document.getElementById('ticketDetailsModal').classList.add('active');
        } catch (error) {
            console.error('Error loading ticket details:', error);
            this.showNotification('Failed to load ticket details', 'error');
        }
    }

    renderTicketDetails(ticket, comments) {
        const title = document.getElementById('ticketDetailsTitle');
        const body = document.getElementById('ticketDetailsBody');
        const actions = document.getElementById('ticketDetailsActions');

        title.textContent = `${ticket.ticket_number}: ${ticket.subject}`;

        const creator = this.getUserName(ticket.created_by);
        const assignee = ticket.assigned_to ? this.getUserName(ticket.assigned_to) : 'Unassigned';
        const createdDate = new Date(ticket.created_at).toLocaleString();
        const updatedDate = new Date(ticket.updated_at).toLocaleString();

        body.innerHTML = `
            <div class="ticket-details-section">
                <h3>Ticket Information</h3>
                <div class="detail-row">
                    <span class="detail-label">Status:</span>
                    <span class="detail-value">
                        <span class="badge status-${ticket.status}">${this.formatStatus(ticket.status)}</span>
                    </span>
                </div>
                <div class="detail-row">
                    <span class="detail-label">Priority:</span>
                    <span class="detail-value">
                        <span class="badge priority-${ticket.priority}">${ticket.priority.toUpperCase()}</span>
                    </span>
                </div>
                <div class="detail-row">
                    <span class="detail-label">Category:</span>
                    <span class="detail-value">${this.escapeHtml(ticket.category || 'N/A')}</span>
                </div>
                <div class="detail-row">
                    <span class="detail-label">Subcategory:</span>
                    <span class="detail-value">${this.escapeHtml(ticket.subcategory || 'N/A')}</span>
                </div>
                <div class="detail-row">
                    <span class="detail-label">Created By:</span>
                    <span class="detail-value">${this.escapeHtml(creator)}</span>
                </div>
                <div class="detail-row">
                    <span class="detail-label">Assigned To:</span>
                    <span class="detail-value">${this.escapeHtml(assignee)}</span>
                </div>
                <div class="detail-row">
                    <span class="detail-label">Created:</span>
                    <span class="detail-value">${createdDate}</span>
                </div>
                <div class="detail-row">
                    <span class="detail-label">Last Updated:</span>
                    <span class="detail-value">${updatedDate}</span>
                </div>
            </div>

            <div class="ticket-details-section">
                <h3>Description</h3>
                <p style="line-height: 1.6; color: #555;">${this.escapeHtml(ticket.description)}</p>
            </div>

            <div class="ticket-details-section comments-section">
                <h3>Comments (${comments.length})</h3>
                ${comments.length === 0 ? '<p style="color: #999;">No comments yet</p>' : ''}
                ${comments.map(comment => this.renderComment(comment)).join('')}
                
                <div class="comment-form">
                    <h4>Add Comment</h4>
                    <textarea id="newComment" placeholder="Type your comment here..."></textarea>
                    <button class="btn btn-primary" onclick="helpdeskApp.addComment()" style="margin-top: 10px;">Post Comment</button>
                </div>
            </div>
        `;

        // Render action buttons based on user role
        const isShadie = this.currentUser.username === 'louwS@namwater.com.na';
        const isITStaff = ['tjivikuaM@namwater.com.na', 'shihepoV@namwater.com.na', 'AssetmanagementAD'].includes(this.currentUser.username);
        const canManage = isShadie || isITStaff;

        actions.innerHTML = `
            ${isShadie && ticket.status !== 'closed' ? `
                <!-- Shadie can assign tickets -->
                <select id="assignSelect" class="btn" style="padding: 8px 12px;">
                    <option value="">Assign To IT Staff</option>
                    ${this.users.filter(u => ['tjivikuaM@namwater.com.na', 'shihepoV@namwater.com.na'].includes(u.username)).map(u => 
                        `<option value="${u.id}" ${ticket.assigned_to === u.id ? 'selected' : ''}>${u.firstname || ''} ${u.surname || ''} (${u.username})</option>`
                    ).join('')}
                </select>
                <button class="btn btn-primary" onclick="helpdeskApp.assignTicket()">Assign & Notify</button>
            ` : ''}
            ${isITStaff && ticket.status !== 'closed' ? `
                <!-- IT staff can update status -->
                <select id="statusSelect" class="btn" style="padding: 8px 12px;">
                    <option value="">Change Status</option>
                    <option value="open" ${ticket.status === 'open' ? 'selected' : ''}>Open</option>
                    <option value="in_progress" ${ticket.status === 'in_progress' ? 'selected' : ''}>In Progress</option>
                    <option value="waiting_for_user" ${ticket.status === 'waiting_for_user' ? 'selected' : ''}>Waiting for User</option>
                    <option value="resolved" ${ticket.status === 'resolved' ? 'selected' : ''}>Resolved</option>
                    <option value="closed" ${ticket.status === 'closed' ? 'selected' : ''}>Closed</option>
                </select>
                <button class="btn btn-primary" onclick="helpdeskApp.updateTicketStatus()">Update Status</button>
            ` : ''}
            <button class="btn btn-secondary" onclick="closeTicketDetails()">Close</button>
        `;
    }

    renderComment(comment) {
        const author = this.getUserName(comment.user_id);
        const date = new Date(comment.created_at).toLocaleString();

        return `
            <div class="comment">
                <div class="comment-header">
                    <span class="comment-author">${this.escapeHtml(author)}</span>
                    <span class="comment-date">${date}</span>
                </div>
                <div class="comment-text">${this.escapeHtml(comment.comment)}</div>
            </div>
        `;
    }

    async addComment() {
        const commentText = document.getElementById('newComment').value.trim();
        if (!commentText) {
            this.showNotification('Please enter a comment', 'error');
            return;
        }

        try {
            const response = await fetch(`${this.apiBase}/helpdesk/comments`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    ticket_id: this.currentTicket.id,
                    user_id: this.currentUser.id,
                    comment: commentText,
                    is_internal: 0
                })
            });

            if (!response.ok) {
                throw new Error('Failed to add comment');
            }

            this.showNotification('Comment added successfully', 'success');
            document.getElementById('newComment').value = '';
            await this.openTicketDetails(this.currentTicket.id);
        } catch (error) {
            console.error('Error adding comment:', error);
            this.showNotification('Failed to add comment', 'error');
        }
    }

    async updateTicketStatus() {
        const newStatus = document.getElementById('statusSelect').value;
        if (!newStatus) {
            this.showNotification('Please select a status', 'error');
            return;
        }

        try {
            const response = await fetch(`${this.apiBase}/helpdesk/tickets/${this.currentTicket.id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ status: newStatus })
            });

            if (!response.ok) {
                throw new Error('Failed to update status');
            }

            this.showNotification('Status updated successfully', 'success');
            await this.loadTickets();
            await this.openTicketDetails(this.currentTicket.id);
        } catch (error) {
            console.error('Error updating status:', error);
            this.showNotification('Failed to update status', 'error');
        }
    }

    async assignTicket() {
        const assigneeId = document.getElementById('assignSelect').value;
        if (!assigneeId) {
            this.showNotification('Please select an assignee', 'error');
            return;
        }

        try {
            const response = await fetch(`${this.apiBase}/helpdesk/tickets/${this.currentTicket.id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ assigned_to: parseInt(assigneeId) })
            });

            if (!response.ok) {
                throw new Error('Failed to assign ticket');
            }

            this.showNotification('Ticket assigned successfully', 'success');
            await this.loadTickets();
            await this.openTicketDetails(this.currentTicket.id);
        } catch (error) {
            console.error('Error assigning ticket:', error);
            this.showNotification('Failed to assign ticket', 'error');
        }
    }

    closeNewTicketModal() {
        document.getElementById('newTicketModal').classList.remove('active');
    }

    getUserName(userId) {
        if (!userId) return 'Unknown';
        const user = this.users.find(u => u.id === userId);
        if (!user) return 'Unknown';
        return user.firstname && user.surname 
            ? `${user.firstname} ${user.surname}` 
            : user.username;
    }

    formatStatus(status) {
        return status.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
    }

    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    showNotification(message, type = 'info') {
        if (window.app && window.app.showNotification) {
            window.app.showNotification(message, type);
        } else {
            alert(message);
        }
    }
}

// Global functions for modal controls
function closeNewTicketModal() {
    if (window.helpdeskApp) {
        window.helpdeskApp.closeNewTicketModal();
    }
}

function closeTicketDetails() {
    document.getElementById('ticketDetailsModal').classList.remove('active');
}

// Initialize the helpdesk app
const helpdeskApp = new HelpdeskApp();
window.helpdeskApp = helpdeskApp;
