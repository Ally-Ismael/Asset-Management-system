// Email Templates for Helpdesk System

const emailConfig = require('./email-config');

// Base email template with NamWater branding
const baseTemplate = (content) => `
<!DOCTYPE html>
<html>
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <style>
        body {
            font-family: Arial, sans-serif;
            line-height: 1.6;
            color: #333;
            margin: 0;
            padding: 0;
            background-color: #f4f4f4;
        }
        .email-container {
            max-width: 600px;
            margin: 20px auto;
            background: white;
            border-radius: 8px;
            overflow: hidden;
            box-shadow: 0 2px 8px rgba(0,0,0,0.1);
        }
        .header {
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            color: white;
            padding: 30px 20px;
            text-align: center;
        }
        .header h1 {
            margin: 0;
            font-size: 24px;
        }
        .content {
            padding: 30px 20px;
        }
        .ticket-info {
            background: #f8f9fa;
            padding: 15px;
            border-radius: 5px;
            margin: 20px 0;
            border-left: 4px solid #667eea;
        }
        .ticket-info p {
            margin: 8px 0;
        }
        .ticket-info strong {
            color: #667eea;
        }
        .button {
            display: inline-block;
            padding: 12px 30px;
            background: #667eea;
            color: white;
            text-decoration: none;
            border-radius: 5px;
            margin: 20px 0;
            font-weight: bold;
        }
        .button:hover {
            background: #5568d3;
        }
        .footer {
            background: #f8f9fa;
            padding: 20px;
            text-align: center;
            font-size: 12px;
            color: #666;
            border-top: 1px solid #ddd;
        }
        .priority-urgent {
            color: #dc3545;
            font-weight: bold;
        }
        .priority-high {
            color: #fd7e14;
            font-weight: bold;
        }
        .priority-medium {
            color: #ffc107;
            font-weight: bold;
        }
        .priority-low {
            color: #28a745;
            font-weight: bold;
        }
    </style>
</head>
<body>
    <div class="email-container">
        <div class="header">
            <h1>🎫 NamWater IT Help Desk</h1>
        </div>
        <div class="content">
            ${content}
        </div>
        <div class="footer">
            <p><strong>NamWater IT Help Desk</strong></p>
            <p>This is an automated message. Please do not reply directly to this email.</p>
            <p>For support, email: HelpDeskIT@namwater.com.na</p>
        </div>
    </div>
</body>
</html>
`;

// Template for ticket confirmation (sent to ticket creator)
const ticketConfirmation = (ticketData) => {
    const priorityClass = `priority-${ticketData.priority}`;
    
    const content = `
        <h2>Your Ticket Has Been Created</h2>
        <p>Hello,</p>
        <p>Your help desk ticket has been successfully created and our IT team has been notified.</p>
        
        <div class="ticket-info">
            <p><strong>Ticket Number:</strong> ${ticketData.ticket_number}</p>
            <p><strong>Subject:</strong> ${ticketData.subject}</p>
            <p><strong>Priority:</strong> <span class="${priorityClass}">${ticketData.priority.toUpperCase()}</span></p>
            <p><strong>Status:</strong> ${ticketData.status}</p>
            <p><strong>Category:</strong> ${ticketData.category}</p>
        </div>
        
        <p><strong>Description:</strong></p>
        <p style="background: #f8f9fa; padding: 15px; border-radius: 5px;">${ticketData.description}</p>
        
        <p>You can track your ticket status online:</p>
        <a href="${emailConfig.settings.baseUrl}/helpdesk-new.html" class="button">View My Tickets</a>
        
        <p>You will receive email updates when your ticket status changes or when IT staff respond.</p>
        <p><strong>Important:</strong> Please keep your ticket number (${ticketData.ticket_number}) for reference.</p>
    `;
    
    return baseTemplate(content);
};

// Template for ticket assignment (sent to IT staff)
const ticketAssignment = (ticketData, assigneeData) => {
    const priorityClass = `priority-${ticketData.priority}`;
    
    const content = `
        <h2>New Ticket Assigned to You</h2>
        <p>Hello ${assigneeData.firstname || assigneeData.username},</p>
        <p>A help desk ticket has been assigned to you. Please review and respond as soon as possible.</p>
        
        <div class="ticket-info">
            <p><strong>Ticket Number:</strong> ${ticketData.ticket_number}</p>
            <p><strong>Subject:</strong> ${ticketData.subject}</p>
            <p><strong>Priority:</strong> <span class="${priorityClass}">${ticketData.priority.toUpperCase()}</span></p>
            <p><strong>Status:</strong> ${ticketData.status}</p>
            <p><strong>Category:</strong> ${ticketData.category}</p>
            <p><strong>Created By:</strong> ${ticketData.creator_name} (${ticketData.creator_email})</p>
            <p><strong>Created:</strong> ${new Date(ticketData.created_at).toLocaleString()}</p>
        </div>
        
        <p><strong>Description:</strong></p>
        <p style="background: #f8f9fa; padding: 15px; border-radius: 5px;">${ticketData.description}</p>
        
        <p>Please login to the help desk system to view full details and respond:</p>
        <a href="${emailConfig.settings.baseUrl}/helpdesk-new.html" class="button">View & Respond to Ticket</a>
        
        <p><strong>Login Credentials:</strong></p>
        <ul>
            <li>URL: ${emailConfig.settings.baseUrl}/login.html</li>
            <li>Username: ${assigneeData.username}</li>
            <li>Use your existing system password</li>
        </ul>
    `;
    
    return baseTemplate(content);
};

// Template for ticket status update (sent to ticket creator)
const ticketStatusUpdate = (ticketData, oldStatus, newStatus) => {
    const content = `
        <h2>Ticket Status Updated</h2>
        <p>Hello,</p>
        <p>Your help desk ticket status has been updated.</p>
        
        <div class="ticket-info">
            <p><strong>Ticket Number:</strong> ${ticketData.ticket_number}</p>
            <p><strong>Subject:</strong> ${ticketData.subject}</p>
            <p><strong>Previous Status:</strong> ${oldStatus}</p>
            <p><strong>New Status:</strong> <span style="color: #28a745; font-weight: bold;">${newStatus}</span></p>
        </div>
        
        <p>View full ticket details and any updates from IT staff:</p>
        <a href="${emailConfig.settings.baseUrl}/helpdesk-new.html" class="button">View Ticket Details</a>
    `;
    
    return baseTemplate(content);
};

// Template for new comment/response (sent to ticket creator)
const ticketResponse = (ticketData, comment, responderName) => {
    const content = `
        <h2>New Response to Your Ticket</h2>
        <p>Hello,</p>
        <p>IT staff has responded to your help desk ticket.</p>
        
        <div class="ticket-info">
            <p><strong>Ticket Number:</strong> ${ticketData.ticket_number}</p>
            <p><strong>Subject:</strong> ${ticketData.subject}</p>
            <p><strong>Responded By:</strong> ${responderName}</p>
            <p><strong>Date:</strong> ${new Date(comment.created_at).toLocaleString()}</p>
        </div>
        
        <p><strong>Response:</strong></p>
        <p style="background: #f8f9fa; padding: 15px; border-radius: 5px; border-left: 4px solid #667eea;">${comment.comment}</p>
        
        <p>To view the full conversation and reply:</p>
        <a href="${emailConfig.settings.baseUrl}/helpdesk-new.html" class="button">View Ticket & Reply</a>
        
        <p><strong>Note:</strong> Please do not reply to this email. Use the help desk system to respond to IT staff.</p>
    `;
    
    return baseTemplate(content);
};

// Template for ticket resolved (sent to ticket creator)
const ticketResolved = (ticketData, resolution) => {
    const content = `
        <h2>Your Ticket Has Been Resolved</h2>
        <p>Hello,</p>
        <p>Great news! Your help desk ticket has been resolved.</p>
        
        <div class="ticket-info">
            <p><strong>Ticket Number:</strong> ${ticketData.ticket_number}</p>
            <p><strong>Subject:</strong> ${ticketData.subject}</p>
            <p><strong>Status:</strong> <span style="color: #28a745; font-weight: bold;">RESOLVED</span></p>
            <p><strong>Resolved:</strong> ${new Date().toLocaleString()}</p>
        </div>
        
        ${resolution ? `
        <p><strong>Resolution Details:</strong></p>
        <p style="background: #f8f9fa; padding: 15px; border-radius: 5px; border-left: 4px solid #28a745;">${resolution}</p>
        ` : ''}
        
        <p>If your issue has been resolved to your satisfaction, no further action is needed.</p>
        <p>If you're still experiencing issues, please reply in the ticket or create a new one:</p>
        <a href="${emailConfig.settings.baseUrl}/helpdesk-new.html" class="button">View Ticket</a>
        
        <p>Thank you for using NamWater IT Help Desk!</p>
    `;
    
    return baseTemplate(content);
};

// Template for new ticket notification to Shadie
const newTicketNotificationToAdmin = (ticketData) => {
    const priorityClass = `priority-${ticketData.priority}`;
    
    const content = `
        <h2>New Help Desk Ticket Created</h2>
        <p>Hello Shadie,</p>
        <p>A new help desk ticket has been created and requires assignment to IT staff.</p>
        
        <div class="ticket-info">
            <p><strong>Ticket Number:</strong> ${ticketData.ticket_number}</p>
            <p><strong>Subject:</strong> ${ticketData.subject}</p>
            <p><strong>Priority:</strong> <span class="${priorityClass}">${ticketData.priority.toUpperCase()}</span></p>
            <p><strong>Category:</strong> ${ticketData.category}</p>
            <p><strong>Created By:</strong> ${ticketData.creator_name} (${ticketData.creator_email})</p>
            <p><strong>Created:</strong> ${new Date(ticketData.created_at).toLocaleString()}</p>
        </div>
        
        <p><strong>Description:</strong></p>
        <p style="background: #f8f9fa; padding: 15px; border-radius: 5px;">${ticketData.description}</p>
        
        <p>Please assign this ticket to the appropriate IT staff member:</p>
        <a href="${emailConfig.settings.baseUrl}/helpdesk-new.html" class="button">Assign Ticket</a>
    `;
    
    return baseTemplate(content);
};

module.exports = {
    ticketConfirmation,
    ticketAssignment,
    ticketStatusUpdate,
    ticketResponse,
    ticketResolved,
    newTicketNotificationToAdmin
};
