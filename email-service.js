// Email Service for Helpdesk System
const nodemailer = require('nodemailer');
const emailConfig = require('./email-config');
const emailTemplates = require('./email-templates');

// Create reusable transporter
let transporter = null;

function createTransporter() {
    if (!transporter) {
        transporter = nodemailer.createTransport(emailConfig.smtp);
    }
    return transporter;
}

// Generic send email function
async function sendEmail(to, subject, html, from = null) {
    try {
        const transport = createTransporter();
        
        const mailOptions = {
            from: from || `"${emailConfig.settings.fromName}" <${emailConfig.settings.fromAddress}>`,
            to: to,
            subject: subject,
            html: html
        };

        const info = await transport.sendMail(mailOptions);
        console.log(`Email sent successfully to ${to}: ${info.messageId}`);
        return { success: true, messageId: info.messageId };
    } catch (error) {
        console.error(`Failed to send email to ${to}:`, error.message);
        return { success: false, error: error.message };
    }
}

// Send ticket confirmation to creator
async function sendTicketConfirmation(ticketData, creatorEmail) {
    const subject = `Ticket Created: ${ticketData.ticket_number} - ${ticketData.subject}`;
    const html = emailTemplates.ticketConfirmation(ticketData);
    
    return await sendEmail(creatorEmail, subject, html);
}

// Send ticket assignment notification to IT staff
async function sendTicketAssignment(ticketData, assigneeData) {
    const subject = `Ticket Assigned: ${ticketData.ticket_number} - ${ticketData.subject}`;
    const html = emailTemplates.ticketAssignment(ticketData, assigneeData);
    
    return await sendEmail(assigneeData.email, subject, html);
}

// Send status update notification to creator
async function sendStatusUpdate(ticketData, oldStatus, newStatus, creatorEmail) {
    const subject = `Ticket Status Updated: ${ticketData.ticket_number}`;
    const html = emailTemplates.ticketStatusUpdate(ticketData, oldStatus, newStatus);
    
    return await sendEmail(creatorEmail, subject, html);
}

// Send ticket response notification to creator
async function sendTicketResponse(ticketData, comment, responderName, creatorEmail) {
    const subject = `New Response: ${ticketData.ticket_number} - ${ticketData.subject}`;
    const html = emailTemplates.ticketResponse(ticketData, comment, responderName);
    
    return await sendEmail(creatorEmail, subject, html);
}

// Send ticket resolved notification to creator
async function sendTicketResolved(ticketData, resolution, creatorEmail) {
    const subject = `Ticket Resolved: ${ticketData.ticket_number} - ${ticketData.subject}`;
    const html = emailTemplates.ticketResolved(ticketData, resolution);
    
    return await sendEmail(creatorEmail, subject, html);
}

// Send new ticket alert to Shadie (admin)
async function sendNewTicketAlert(ticketData) {
    const subject = `New Helpdesk Ticket: ${ticketData.ticket_number} - ${ticketData.subject}`;
    const html = emailTemplates.newTicketNotificationToAdmin(ticketData);
    
    return await sendEmail(emailConfig.admins.shadie, subject, html);
}

// Test email connection
async function testConnection() {
    try {
        const transport = createTransporter();
        await transport.verify();
        console.log('Email server connection successful');
        return { success: true, message: 'Email server is ready' };
    } catch (error) {
        console.error('Email server connection failed:', error.message);
        return { success: false, error: error.message };
    }
}

module.exports = {
    sendEmail,
    sendTicketConfirmation,
    sendTicketAssignment,
    sendStatusUpdate,
    sendTicketResponse,
    sendTicketResolved,
    sendNewTicketAlert,
    testConnection
};
