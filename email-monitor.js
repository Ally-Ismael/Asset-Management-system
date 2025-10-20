// Email Monitoring Service for Helpdesk System
// Monitors HelpDeskIT@namwater.com.na inbox and creates tickets from incoming emails

const Imap = require('node-imap');
const { simpleParser } = require('mailparser');
const mysql = require('mysql2');
const emailConfig = require('./email-config');
const emailService = require('./email-service');

// Database connection
const pool = mysql.createPool({
    host: '127.0.0.1',
    user: 'root',
    password: '',
    database: 'asset_management_system',
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
});

const promisePool = pool.promise();

// IMAP connection
let imap = null;
let isMonitoring = false;

function connectToInbox() {
    if (imap) {
        return imap;
    }

    imap = new Imap(emailConfig.imap);

    imap.once('ready', () => {
        console.log('✅ Connected to email inbox');
        openInbox();
    });

    imap.once('error', (err) => {
        console.error('❌ IMAP connection error:', err.message);
    });

    imap.once('end', () => {
        console.log('📧 Email connection ended');
        imap = null;
    });

    return imap;
}

function openInbox() {
    imap.openBox('INBOX', false, (err, box) => {
        if (err) {
            console.error('Error opening inbox:', err.message);
            return;
        }
        console.log(`📬 Inbox opened. Total messages: ${box.messages.total}`);
    });
}

async function processEmail(emailData) {
    try {
        const from = emailData.from.value[0];
        const senderEmail = from.address;
        const senderName = from.name || senderEmail;
        
        // Check if sender exists in users table
        const [users] = await promisePool.query(
            'SELECT id, firstname, surname, email FROM users WHERE email = ?',
            [senderEmail]
        );

        let createdBy = null;
        if (users.length > 0) {
            createdBy = users[0].id;
        } else {
            // Create a guest user account for external email
            const [result] = await promisePool.query(
                'INSERT INTO users (username, email, firstname, surname, role, password) VALUES (?, ?, ?, ?, ?, ?)',
                [senderEmail, senderEmail, senderName, 'Guest', 'user', 'guest-no-login']
            );
            createdBy = result.insertId;
        }

        // Generate ticket number
        const ticketNumber = `TK-${Date.now().toString().slice(-8)}`;

        // Extract subject and body
        const subject = emailData.subject || 'No Subject';
        const description = emailData.text || emailData.html || 'No content';

        // Determine priority based on subject keywords
        let priority = 'medium';
        const subjectLower = subject.toLowerCase();
        if (subjectLower.includes('urgent') || subjectLower.includes('critical')) {
            priority = 'urgent';
        } else if (subjectLower.includes('high') || subjectLower.includes('important')) {
            priority = 'high';
        } else if (subjectLower.includes('low')) {
            priority = 'low';
        }

        // Determine category based on keywords
        let category = 'Other';
        if (subjectLower.includes('hardware') || subjectLower.includes('printer') || subjectLower.includes('computer')) {
            category = 'Hardware';
        } else if (subjectLower.includes('software') || subjectLower.includes('application') || subjectLower.includes('program')) {
            category = 'Software';
        } else if (subjectLower.includes('network') || subjectLower.includes('internet') || subjectLower.includes('wifi')) {
            category = 'Network';
        } else if (subjectLower.includes('email') || subjectLower.includes('outlook')) {
            category = 'Email';
        } else if (subjectLower.includes('access') || subjectLower.includes('password') || subjectLower.includes('login')) {
            category = 'Access';
        }

        // Create ticket in database
        const [ticketResult] = await promisePool.query(
            'INSERT INTO helpdesk_tickets (ticket_number, subject, description, status, priority, category, created_by, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, NOW())',
            [ticketNumber, subject, description, 'open', priority, category, createdBy]
        );

        const ticketId = ticketResult.insertId;

        console.log(`✅ Ticket ${ticketNumber} created from email: ${senderEmail}`);

        // Send confirmation email to sender
        const ticketData = {
            id: ticketId,
            ticket_number: ticketNumber,
            subject: subject,
            description: description,
            priority: priority,
            status: 'open',
            category: category,
            created_at: new Date()
        };

        await emailService.sendTicketConfirmation(ticketData, senderEmail);

        // Send alert to Shadie
        ticketData.creator_name = senderName;
        ticketData.creator_email = senderEmail;
        await emailService.sendNewTicketAlert(ticketData);

        return { success: true, ticketNumber: ticketNumber };
    } catch (error) {
        console.error('Error processing email:', error.message);
        return { success: false, error: error.message };
    }
}

function fetchUnseenEmails() {
    if (!imap) {
        console.log('IMAP not connected');
        return;
    }

    imap.search(['UNSEEN'], (err, results) => {
        if (err) {
            console.error('Error searching for unseen emails:', err.message);
            return;
        }

        if (!results || results.length === 0) {
            console.log('No new emails');
            return;
        }

        console.log(`📨 Found ${results.length} new email(s)`);

        const fetch = imap.fetch(results, { bodies: '', markSeen: emailConfig.settings.markAsRead });

        fetch.on('message', (msg, seqno) => {
            console.log(`Processing email #${seqno}`);

            msg.on('body', (stream, info) => {
                simpleParser(stream, async (err, parsed) => {
                    if (err) {
                        console.error('Error parsing email:', err.message);
                        return;
                    }

                    await processEmail(parsed);
                });
            });

            msg.once('end', () => {
                console.log(`Finished processing email #${seqno}`);
            });
        });

        fetch.once('error', (err) => {
            console.error('Fetch error:', err.message);
        });

        fetch.once('end', () => {
            console.log('Done fetching all emails');
        });
    });
}

function startMonitoring() {
    if (isMonitoring) {
        console.log('Email monitoring already running');
        return;
    }

    console.log('🚀 Starting email monitoring service...');
    
    const imapConnection = connectToInbox();
    imapConnection.connect();

    // Check for new emails periodically
    setInterval(() => {
        if (imap && imap.state === 'authenticated') {
            fetchUnseenEmails();
        }
    }, emailConfig.settings.checkInterval);

    isMonitoring = true;
    console.log(`✅ Email monitoring started. Checking inbox every ${emailConfig.settings.checkInterval / 1000} seconds`);
}

function stopMonitoring() {
    if (imap) {
        imap.end();
    }
    isMonitoring = false;
    console.log('⏹️ Email monitoring stopped');
}

// Export functions
module.exports = {
    startMonitoring,
    stopMonitoring,
    isMonitoring: () => isMonitoring
};

// If run directly, start monitoring
if (require.main === module) {
    console.log('📧 Email Monitor Service');
    console.log('========================');
    startMonitoring();

    // Handle graceful shutdown
    process.on('SIGINT', () => {
        console.log('\nShutting down...');
        stopMonitoring();
        process.exit(0);
    });
}
