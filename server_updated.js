const express = require('express');
const cors = require('cors');
const mysql = require('mysql2');
const path = require('path');
const bcrypt = require('bcrypt');

// Import email services
const emailService = require('./email-service');
const emailMonitor = require('./email-monitor');

// Test email connection on startup
emailService.testConnection().then(result => {
  if (result.success) {
    console.log('✅ Email service ready');
  } else {
    console.log('⚠️  Email service unavailable:', result.error);
    console.log('   Tickets will work without email notifications');
  }
});

const app = express();
const port = 3000;

// Middleware
app.use(cors());
app.use(express.json());

// Serve static files from the current directory
// Serve static files from the current directory
app.use(express.static(path.join(__dirname)));

// Serve index.html as the home page
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'index.html'));
});

// MariaDB connection pool
const pool = mysql.createPool({
  host: '127.0.0.1',
  user: 'root',
  password: '', // add your password if you have one
  database: 'asset_management_system',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});

// Test DB connection
pool.getConnection((err, connection) => {
  if (err) {
    console.error('Database connection failed:', err.message);
  } else {
    console.log('Connected to MariaDB database!');
    connection.release();
  }
});

// Example: Get all assets
app.get('/api/assets', (req, res) => {
  pool.query('SELECT * FROM assets', (err, results) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(results);
  });
});

// Example: Add a new asset
app.post('/api/assets', (req, res) => {
  const asset = req.body;
  pool.query(
    'INSERT INTO assets (asset_number, type, description, status, location, purchase_date, serial_number, module_or_mac, created_by) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
    [
      asset.asset_number,
      asset.type,
      asset.description,
      asset.status || 'available',
      asset.location,
      asset.purchase_date,
      asset.serial_number,
      asset.module_or_mac,
      asset.created_by
    ],
    (err, results) => {
      if (err) return res.status(500).json({ error: err.message });
      res.json({ id: results.insertId, ...asset });
    }
  );
});

// Example: Get all users
app.get('/api/users', (req, res) => {
  pool.query('SELECT * FROM users', (err, results) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(results);
  });
});

// Add new user (for IT admins tjivikua and veronika)
app.post('/api/users', (req, res) => {
  const user = req.body;

  // Hash the password
  bcrypt.hash(user.password, 10, (err, hashedPassword) => {
    if (err) return res.status(500).json({ error: err.message });

    pool.query(
      'INSERT INTO users (username, password, firstname, surname, email, role, created_at) VALUES (?, ?, ?, ?, ?, ?, NOW())',
      [
        user.username,
        hashedPassword,
        user.firstname,
        user.surname,
        user.email,
        user.role || 'user'
      ],
      (err, results) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ id: results.insertId, ...user });
      }
    );
  });
});

// Update user (full update)
app.put('/api/users/:id', (req, res) => {
  const { id } = req.params;
  const user = req.body;

  // Handle password change with current password verification
  if (user.currentPassword && user.newPassword) {
    // First verify current password
    pool.query('SELECT password FROM users WHERE id = ?', [id], (err, results) => {
      if (err) return res.status(500).json({ error: err.message });
      if (results.length === 0) return res.status(404).json({ error: 'User not found' });

      bcrypt.compare(user.currentPassword, results[0].password, (err, isMatch) => {
        if (err) return res.status(500).json({ error: err.message });
        if (!isMatch) return res.status(401).json({ error: 'Current password is incorrect' });

        // Hash new password
        bcrypt.hash(user.newPassword, 10, (err, hashedPassword) => {
          if (err) return res.status(500).json({ error: err.message });

          pool.query(
            'UPDATE users SET password = ?, updated_at = NOW() WHERE id = ?',
            [hashedPassword, id],
            (err, results) => {
              if (err) return res.status(500).json({ error: err.message });
              res.json({ message: 'Password updated successfully' });
            }
          );
        });
      });
    });
  } else if (user.password) {
    // Direct password update (for admin use)
    bcrypt.hash(user.password, 10, (err, hashedPassword) => {
      if (err) return res.status(500).json({ error: err.message });

      pool.query(
        'UPDATE users SET username = ?, password = ?, firstname = ?, surname = ?, email = ?, role = ?, updated_at = NOW() WHERE id = ?',
        [user.username, hashedPassword, user.firstname, user.surname, user.email, user.role, id],
        (err, results) => {
          if (err) return res.status(500).json({ error: err.message });
          if (results.affectedRows === 0) {
            return res.status(404).json({ error: 'User not found' });
          }
          res.json({ message: 'User updated successfully' });
        }
      );
    });
  } else {
    // Update other fields without password
    pool.query(
      'UPDATE users SET username = ?, firstname = ?, surname = ?, email = ?, role = ?, updated_at = NOW() WHERE id = ?',
      [user.username, user.firstname, user.surname, user.email, user.role, id],
      (err, results) => {
        if (err) return res.status(500).json({ error: err.message });
        if (results.affectedRows === 0) {
          return res.status(404).json({ error: 'User not found' });
        }
        res.json({ message: 'User updated successfully' });
      }
    );
  }
});

// Delete user
app.delete('/api/users/:id', (req, res) => {
  const { id } = req.params;
  pool.query('DELETE FROM users WHERE id = ?', [id], (err, results) => {
    if (err) return res.status(500).json({ error: err.message });
    if (results.affectedRows === 0) {
      return res.status(404).json({ error: 'User not found' });
    }
    res.json({ message: 'User deleted successfully' });
  });
});

// Example: User login (simple, for demo)
app.post('/api/login', (req, res) => {
  const { username, password } = req.body;
  console.log(`Login attempt for username: ${username}`);
  pool.query(
    'SELECT * FROM users WHERE username = ?',
    [username],
    (err, userResults) => {
      if (err) {
        console.error('Database error during login:', err);
        return res.status(500).json({ error: err.message });
      }
      if (userResults.length === 0) {
        console.log('Login failed: user not found');
        return res.status(401).json({ error: 'Invalid credentials' });
      }
      const user = userResults[0];
      // Compare hashed password
      bcrypt.compare(password, user.password, (err, result) => {
        if (err) {
          console.error('Error comparing passwords:', err);
          return res.status(500).json({ error: err.message });
        }
        if (!result) {
          console.log('Login failed: incorrect password');
          return res.status(401).json({ error: 'Invalid credentials' });
        }
        // Don't send password back to client
        delete user.password;
        console.log(`Login successful for user: ${username}`);
        res.json(user);
      });
    }
  );
});

// Helpdesk Tickets API endpoints
app.get('/api/helpdesk/tickets', (req, res) => {
  pool.query('SELECT * FROM helpdesk_tickets ORDER BY created_at DESC', (err, results) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(results);
  });
});

app.post('/api/helpdesk/tickets', (req, res) => {
  const ticket = req.body;
  pool.query(
    'INSERT INTO helpdesk_tickets (ticket_number, subject, description, status, priority, category, subcategory, created_by, assigned_to, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, NOW())',
    [
      ticket.ticket_number,
      ticket.subject,
      ticket.description,
      ticket.status || 'open',
      ticket.priority || 'medium',
      ticket.category,
      ticket.subcategory,
      ticket.created_by,
      ticket.assigned_to
    ],
    (err, results) => {
      if (err) return res.status(500).json({ error: err.message });
      
      const ticketId = results.insertId;
      const ticketData = { id: ticketId, ...ticket, created_at: new Date() };
      
      // Send confirmation email to creator
      pool.query('SELECT email, firstname, surname FROM users WHERE id = ?', [ticket.created_by], (err, users) => {
        if (!err && users.length > 0) {
          const creator = users[0];
          emailService.sendTicketConfirmation(ticketData, creator.email).catch(console.error);
          
          // Send alert to Shadie
          ticketData.creator_name = `${creator.firstname || ''} ${creator.surname || ''}`.trim() || creator.email;
          ticketData.creator_email = creator.email;
          emailService.sendNewTicketAlert(ticketData).catch(console.error);
        }
      });
      
      res.json({ id: ticketId, ...ticket });
    }
  );
});

// Enhanced ticket update with email notifications
app.put('/api/helpdesk/tickets/:id', (req, res) => {
  const { id } = req.params;
  const updates = req.body;

  // First get the old ticket data
  pool.query('SELECT * FROM helpdesk_tickets WHERE id = ?', [id], (err, oldTickets) => {
    if (err) return res.status(500).json({ error: err.message });
    if (oldTickets.length === 0) return res.status(404).json({ error: 'Ticket not found' });
    
    const oldTicket = oldTickets[0];
    const fields = Object.keys(updates).filter(key => updates[key] !== undefined);
    const values = fields.map(key => updates[key]);
    const setClause = fields.map(field => `${field} = ?`).join(', ');

    if (fields.length === 0) {
      return res.status(400).json({ error: 'No fields to update' });
    }

    // Update the ticket
    pool.query(
      `UPDATE helpdesk_tickets SET ${setClause}, updated_at = NOW() WHERE id = ?`,
      [...values, id],
      (err, results) => {
        if (err) return res.status(500).json({ error: err.message });
        
        // Handle email notifications based on what changed
        
        // If status changed, notify creator
        if (updates.status && updates.status !== oldTicket.status) {
          pool.query(
            'SELECT t.*, u.email FROM helpdesk_tickets t JOIN users u ON t.created_by = u.id WHERE t.id = ?',
            [id],
            (err, tickets) => {
              if (!err && tickets.length > 0) {
                const ticket = tickets[0];
                emailService.sendStatusUpdate(ticket, oldTicket.status, updates.status, ticket.email).catch(console.error);
                
                // If resolved, send resolution email
                if (updates.status === 'resolved') {
                  emailService.sendTicketResolved(ticket, updates.resolution || '', ticket.email).catch(console.error);
                }
              }
            }
          );
        }
        
        // If assigned, notify assignee
        if (updates.assigned_to && updates.assigned_to !== oldTicket.assigned_to) {
          pool.query(
            'SELECT u.id, u.email, u.firstname, u.surname, u.username, t.* FROM users u, helpdesk_tickets t WHERE u.id = ? AND t.id = ?',
            [updates.assigned_to, id],
            (err, results) => {
              if (!err && results.length > 0) {
                const row = results[0];
                const assigneeData = {
                  id: row.id,
                  email: row.email,
                  firstname: row.firstname,
                  surname: row.surname,
                  username: row.username
                };
                const ticketData = {
                  ticket_number: row.ticket_number,
                  subject: row.subject,
                  description: row.description,
                  priority: row.priority,
                  status: row.status,
                  category: row.category,
                  created_at: row.created_at
                };
                
                // Get creator info
                pool.query('SELECT email, firstname, surname FROM users WHERE id = ?', [row.created_by], (err, creators) => {
                  if (!err && creators.length > 0) {
                    const creator = creators[0];
                    ticketData.creator_name = `${creator.firstname || ''} ${creator.surname || ''}`.trim();
                    ticketData.creator_email = creator.email;
                    emailService.sendTicketAssignment(ticketData, assigneeData).catch(console.error);
                  }
                });
              }
            }
          );
        }
        
        res.json({ message: 'Ticket updated successfully' });
      }
    );
  });
});

// Helpdesk Comments API endpoints
app.get('/api/helpdesk/comments/:ticketId', (req, res) => {
  const { ticketId } = req.params;
  pool.query('SELECT * FROM helpdesk_comments WHERE ticket_id = ? ORDER BY created_at ASC', [ticketId], (err, results) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(results);
  });
});

app.post('/api/helpdesk/comments', (req, res) => {
  const comment = req.body;
  pool.query(
    'INSERT INTO helpdesk_comments (ticket_id, user_id, comment, is_internal, created_at) VALUES (?, ?, ?, ?, NOW())',
    [
      comment.ticket_id,
      comment.user_id,
      comment.comment,
      comment.is_internal || 0
    ],
    (err, results) => {
      if (err) return res.status(500).json({ error: err.message });
      
      const commentId = results.insertId;
      const commentData = { id: commentId, ...comment, created_at: new Date() };
      
      // Send email notification to ticket creator
      pool.query(
        'SELECT t.ticket_number, t.subject, t.created_by, u.email FROM helpdesk_tickets t JOIN users u ON t.created_by = u.id WHERE t.id = ?',
        [comment.ticket_id],
        (err, tickets) => {
          if (!err && tickets.length > 0) {
            const ticket = tickets[0];
            // Get commenter name
            pool.query('SELECT firstname, surname FROM users WHERE id = ?', [comment.user_id], (err, users) => {
              if (!err && users.length > 0) {
                const commenter = users[0];
                const responderName = `${commenter.firstname || ''} ${commenter.surname || ''}`.trim();
                emailService.sendTicketResponse(ticket, commentData, responderName, ticket.email).catch(console.error);
              }
            });
          }
        }
      );
      
      res.json({ id: commentId, ...comment });
    }
  );
});

// Asset Categories API endpoints
app.get('/api/asset-categories', (req, res) => {
  pool.query('SELECT * FROM asset_categories ORDER BY name', (err, results) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(results);
  });
});

app.post('/api/asset-categories', (req, res) => {
  const category = req.body;
  pool.query(
    'INSERT INTO asset_categories (name, description, parent_id, created_at) VALUES (?, ?, ?, NOW())',
    [
      category.name,
      category.description,
      category.parent_id
    ],
    (err, results) => {
      if (err) return res.status(500).json({ error: err.message });
      res.json({ id: results.insertId, ...category });
    }
  );
});

// Locations API endpoints
app.get('/api/locations', (req, res) => {
  pool.query('SELECT * FROM locations ORDER BY name', (err, results) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(results);
  });
});

app.post('/api/locations', (req, res) => {
  const location = req.body;
  pool.query(
    'INSERT INTO locations (name, description, address, parent_id, created_at) VALUES (?, ?, ?, ?, NOW())',
    [
      location.name,
      location.description,
      location.address,
      location.parent_id
    ],
    (err, results) => {
      if (err) return res.status(500).json({ error: err.message });
      res.json({ id: results.insertId, ...location });
    }
  );
});

// Suppliers API endpoints
app.get('/api/suppliers', (req, res) => {
  pool.query('SELECT * FROM suppliers ORDER BY name', (err, results) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(results);
  });
});

app.post('/api/suppliers', (req, res) => {
  const supplier = req.body;
  pool.query(
    'INSERT INTO suppliers (name, contact_person, email, phone, address, created_at) VALUES (?, ?, ?, ?, ?, NOW())',
    [
      supplier.name,
      supplier.contact_person,
      supplier.email,
      supplier.phone,
      supplier.address
    ],
    (err, results) => {
      if (err) return res.status(500).json({ error: err.message });
      res.json({ id: results.insertId, ...supplier });
    }
  );
});

// Maintenance Records API endpoints
app.get('/api/maintenance', (req, res) => {
  pool.query('SELECT * FROM maintenance_records ORDER BY performed_at DESC', (err, results) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(results);
  });
});

app.post('/api/maintenance', (req, res) => {
  const record = req.body;
  pool.query(
    'INSERT INTO maintenance_records (asset_id, maintenance_type, description, performed_by, performed_at, next_maintenance_date, cost, supplier_id, notes) VALUES (?, ?, ?, ?, NOW(), ?, ?, ?, ?)',
    [
      record.asset_id,
      record.maintenance_type,
      record.description,
      record.performed_by,
      record.next_maintenance_date,
      record.cost,
      record.supplier_id,
      record.notes
    ],
    (err, results) => {
      if (err) return res.status(500).json({ error: err.message });
      res.json({ id: results.insertId, ...record });
    }
  );
});

// System Settings API endpoints
app.get('/api/settings', (req, res) => {
  pool.query('SELECT * FROM system_settings', (err, results) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(results);
  });
});

app.put('/api/settings/:key', (req, res) => {
  const { key } = req.params;
  const { value, type } = req.body;

  pool.query(
    'UPDATE system_settings SET setting_value = ?, setting_type = ?, updated_at = NOW() WHERE setting_key = ?',
    [value, type, key],
    (err, results) => {
      if (err) return res.status(500).json({ error: err.message });
      if (results.affectedRows === 0) {
        return res.status(404).json({ error: 'Setting not found' });
      }
      res.json({ message: 'Setting updated successfully' });
    }
  );
});

// General notifications endpoint
app.get('/api/notifications', (req, res) => {
  // For now, return IT helpdesk notifications for IT users
  // This can be expanded to include other types of notifications
  const userId = req.query.userId; // Optional user ID parameter

  if (!userId) {
    return res.json([]); // Return empty array if no user ID provided
  }

  // Check if user is IT admin (tjivikua or veronika)
  pool.query('SELECT username FROM users WHERE id = ?', [userId], (err, userResults) => {
    if (err) return res.status(500).json({ error: err.message });

    if (userResults.length === 0) {
      return res.json([]);
    }

    const username = userResults[0].username;

    if (username === 'tjivikuaM@namwater.com.na' || username === 'shihepoV@namwater.com.na') {
      // Get open helpdesk tickets assigned to IT users
      pool.query(`
        SELECT
          ht.id,
          CONCAT('Helpdesk Ticket #', ht.ticket_number) as title,
          CONCAT('Priority: ', ht.priority, ' - ', LEFT(ht.subject, 50), IF(LENGTH(ht.subject) > 50, '...', '')) as message,
          CASE
            WHEN ht.priority = 'high' THEN 'error'
            WHEN ht.priority = 'medium' THEN 'warning'
            ELSE 'info'
          END as type,
          ht.created_at
        FROM helpdesk_tickets ht
        WHERE ht.status IN ('open', 'in_progress', 'waiting_for_user')
        AND (ht.assigned_to IN (
          SELECT id FROM users WHERE username IN ('tjivikuaM@namwater.com.na', 'shihepoV@namwater.com.na')
        ) OR ht.assigned_to IS NULL)
        ORDER BY ht.priority DESC, ht.created_at DESC
        LIMIT 10
      `, (err, results) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(results);
      });
    } else {
      // For regular users, return empty array or other notifications
      res.json([]);
    }
  });
});

// Notifications API endpoint (for IT helpdesk notifications)
app.get('/api/notifications/it-helpdesk', (req, res) => {
  // Get open helpdesk tickets assigned to IT users (tjivikua and veronika)
  pool.query(`
    SELECT ht.*, u.firstname, u.surname, u.email
    FROM helpdesk_tickets ht
    JOIN users u ON ht.created_by = u.id
    WHERE ht.status IN ('open', 'in_progress', 'waiting_for_user')
    AND (ht.assigned_to IN (
      SELECT id FROM users WHERE username IN ('tjivikuaM@namwater.com.na', 'shihepoV@namwater.com.na')
    ) OR ht.assigned_to IS NULL)
    ORDER BY ht.priority DESC, ht.created_at DESC
  `, (err, results) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(results);
  });
});

// Transactions API endpoints
app.get('/api/transactions', (req, res) => {
  pool.query('SELECT * FROM transactions ORDER BY timestamp DESC', (err, results) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(results);
  });
});

// Get recent transactions
app.get('/api/transactions/recent', (req, res) => {
  const limit = req.query.limit || 10;
  pool.query('SELECT * FROM transactions ORDER BY timestamp DESC LIMIT ?', [limit], (err, results) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(results);
  });
});

// Update user password
app.put('/api/users/:id', (req, res) => {
  const { id } = req.params;
  const { password } = req.body;

  if (!password) {
    return res.status(400).json({ error: 'Password is required' });
  }

  // Hash the new password
  bcrypt.hash(password, 10, (err, hashedPassword) => {
    if (err) return res.status(500).json({ error: err.message });

    pool.query(
      'UPDATE users SET password = ? WHERE id = ?',
      [hashedPassword, id],
      (err, results) => {
        if (err) return res.status(500).json({ error: err.message });
        if (results.affectedRows === 0) {
          return res.status(404).json({ error: 'User not found' });
        }
        res.json({ message: 'Password updated successfully' });
      }
    );
  });
});

app.post('/api/transactions', (req, res) => {
  const transaction = req.body;
  pool.query(
    'INSERT INTO transactions (asset_id, asset_number, action, user_id, user_name, timestamp, location, condition, reason, issued_to, return_date, due_date, notes) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
    [
      transaction.assetId,
      transaction.assetNumber,
      transaction.action,
      transaction.userId,
      transaction.userName,
      transaction.timestamp,
      transaction.location,
      transaction.condition,
      transaction.reason,
      transaction.issuedTo,
      transaction.returnDate,
      transaction.dueDate,
      transaction.notes
    ],
    (err, results) => {
      if (err) return res.status(500).json({ error: err.message });
      res.json({ id: results.insertId, ...transaction });
    }
  );
});

// Logs API endpoints
app.get('/api/logs', (req, res) => {
  pool.query('SELECT * FROM logs ORDER BY timestamp DESC', (err, results) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(results);
  });
});

app.post('/api/logs', (req, res) => {
  const log = req.body;
  pool.query(
    'INSERT INTO logs (action, message, user, user_id, timestamp, ip_address, user_agent) VALUES (?, ?, ?, ?, ?, ?, ?)',
    [
      log.action,
      log.message,
      log.user,
      log.userId,
      log.timestamp,
      log.ipAddress,
      log.userAgent
    ],
    (err, results) => {
      if (err) return res.status(500).json({ error: err.message });
      res.json({ id: results.insertId, ...log });
    }
  );
});

// Entrance/Exit Logs API endpoints
app.get('/api/entrance-logs', (req, res) => {
  pool.query('SELECT * FROM entrance_exit_logs ORDER BY timestamp DESC', (err, results) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(results);
  });
});

app.post('/api/entrance-logs', (req, res) => {
  const log = req.body;
  pool.query(
    'INSERT INTO entrance_exit_logs (asset_number, laptop_type, employee_name, laptop_brand, laptop_model, serial_number, action, timestamp, officer_id, officer_name, location, purpose, condition, notes) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
    [
      log.assetNumber,
      log.laptopType,
      log.employeeName,
      log.laptopBrand,
      log.laptopModel,
      log.serialNumber,
      log.action,
      log.timestamp,
      log.officerId,
      log.officerName,
      log.location,
      log.purpose,
      log.condition,
      log.notes
    ],
    (err, results) => {
      if (err) return res.status(500).json({ error: err.message });
      res.json({ id: results.insertId, ...log });
    }
  );
});

// Reports API endpoints
app.get('/api/reports/dashboard-stats', (req, res) => {
  const queries = {
    totalAssets: 'SELECT COUNT(*) as count FROM assets',
    availableAssets: 'SELECT COUNT(*) as count FROM assets WHERE status = "available"',
    checkedOutAssets: 'SELECT COUNT(*) as count FROM assets WHERE status = "checked_out"',
    totalTransactions: 'SELECT COUNT(*) as count FROM transactions',
    todayTransactions: 'SELECT COUNT(*) as count FROM transactions WHERE DATE(timestamp) = CURDATE()'
  };

  const results = {};
  let completed = 0;
  const total = Object.keys(queries).length;

  Object.keys(queries).forEach(key => {
    pool.query(queries[key], (err, result) => {
      if (err) return res.status(500).json({ error: err.message });
      results[key] = result[0].count;
      completed++;
      if (completed === total) {
        res.json(results);
      }
    });
  });
});

app.get('/api/reports/recent-transactions', (req, res) => {
  const limit = req.query.limit || 10;
  pool.query('SELECT * FROM transactions ORDER BY timestamp DESC LIMIT ?', [limit], (err, results) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(results);
  });
});

app.get('/api/reports/asset-status', (req, res) => {
  pool.query('SELECT status, COUNT(*) as count FROM assets GROUP BY status', (err, results) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(results);
  });
});

app.get('/api/reports/transactions-by-date', (req, res) => {
  const { startDate, endDate } = req.query;
  let query = 'SELECT DATE(timestamp) as date, COUNT(*) as count FROM transactions';
  let params = [];

  if (startDate && endDate) {
    query += ' WHERE DATE(timestamp) BETWEEN ? AND ?';
    params = [startDate, endDate];
  }

  query += ' GROUP BY DATE(timestamp) ORDER BY date DESC';

  pool.query(query, params, (err, results) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(results);
  });
});

// Update asset status
app.put('/api/assets/:id', (req, res) => {
  const { id } = req.params;
  const updates = req.body;

  // Build dynamic update query
  const fields = Object.keys(updates).filter(key => updates[key] !== undefined);
  const values = fields.map(key => updates[key]);
  const setClause = fields.map(field => `${field} = ?`).join(', ');

  if (fields.length === 0) {
    return res.status(400).json({ error: 'No fields to update' });
  }

  pool.query(
    `UPDATE assets SET ${setClause} WHERE id = ?`,
    [...values, id],
    (err, results) => {
      if (err) return res.status(500).json({ error: err.message });
      if (results.affectedRows === 0) {
        return res.status(404).json({ error: 'Asset not found' });
      }
      res.json({ message: 'Asset updated successfully' });
    }
  );
});

// Get asset by asset number
app.get('/api/assets/search/:assetNumber', (req, res) => {
  const { assetNumber } = req.params;
  pool.query('SELECT * FROM assets WHERE asset_number = ?', [assetNumber], (err, results) => {
    if (err) return res.status(500).json({ error: err.message });
    if (results.length === 0) {
      return res.status(404).json({ error: 'Asset not found' });
    }
    res.json(results[0]);
  });
});

// Start server
app.listen(port, () => {
  console.log(`Backend server running at http://localhost:${port}`);
});
