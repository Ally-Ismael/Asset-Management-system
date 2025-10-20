// Email Configuration for Helpdesk System
// Configure your email settings here

module.exports = {
    // SMTP Configuration (for sending emails)
    smtp: {
        host: process.env.SMTP_HOST || 'smtp.gmail.com', // or smtp.office365.com for Microsoft
        port: process.env.SMTP_PORT || 587,
        secure: false, // true for 465, false for other ports
        auth: {
            user: process.env.EMAIL_USER || 'HelpDeskIT@namwater.com.na',
            pass: process.env.EMAIL_PASSWORD || 'your-email-password-here'
        },
        tls: {
            rejectUnauthorized: false // Allow self-signed certificates (for testing)
        }
    },

    // IMAP Configuration (for receiving emails)
    imap: {
        user: process.env.EMAIL_USER || 'HelpDeskIT@namwater.com.na',
        password: process.env.EMAIL_PASSWORD || 'your-email-password-here',
        host: process.env.IMAP_HOST || 'imap.gmail.com', // or outlook.office365.com
        port: process.env.IMAP_PORT || 993,
        tls: true,
        tlsOptions: {
            rejectUnauthorized: false
        },
        connTimeout: 10000, // Connection timeout
        authTimeout: 5000,  // Authentication timeout
        debug: console.log  // Enable debug logging
    },

    // Email Settings
    settings: {
        fromAddress: process.env.EMAIL_USER || 'HelpDeskIT@namwater.com.na',
        fromName: 'NamWater IT Help Desk',
        baseUrl: process.env.BASE_URL || 'http://localhost:3000',
        checkInterval: 60000, // Check inbox every 60 seconds (1 minute)
        markAsRead: true, // Mark processed emails as read
        deleteProcessed: false // Don't delete emails after processing
    },

    // Admin Settings
    admins: {
        shadie: 'louwS@namwater.com.na',
        itAdmins: [
            'tjivikuaM@namwater.com.na',
            'shihepoV@namwater.com.na',
            'AssetmanagementAD@namwater.com.na'
        ]
    }
};

// Instructions for setup:
// 
// For Gmail:
// 1. Enable 2-Factor Authentication on your Google account
// 2. Generate an App Password: https://myaccount.google.com/apppasswords
// 3. Use the App Password instead of your regular password
// 4. SMTP: smtp.gmail.com:587
// 5. IMAP: imap.gmail.com:993
//
// For Microsoft 365:
// 1. Enable SMTP AUTH in Exchange Admin Center
// 2. Use your email and password (or app password if MFA is enabled)
// 3. SMTP: smtp.office365.com:587
// 4. IMAP: outlook.office365.com:993
//
// For custom domain:
// 1. Contact your IT department for SMTP and IMAP server details
// 2. Update the host, port, and authentication settings above
//
// Environment Variables (recommended for production):
// Set these in your .env file or system environment:
// - SMTP_HOST
// - SMTP_PORT
// - IMAP_HOST
// - IMAP_PORT
// - EMAIL_USER
// - EMAIL_PASSWORD
// - BASE_URL
