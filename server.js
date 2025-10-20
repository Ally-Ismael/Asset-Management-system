const express = require('express');
const cors = require('cors');
const mysql = require('mysql2');
const path = require('path');
const bcrypt = require('bcrypt'); // Add this at the top

const app = express();
const port = 3000;

// Middleware
app.use(cors());
app.use(express.json());

// Serve static files from the current directory
app.use(express.static(path.join(__dirname)));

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

  // If password is being updated, hash it
  if (user.password) {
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
  pool.query(
    'SELECT * FROM users WHERE username = ?',
    [username],
    (err, userResults) => {
      if (err) return res.status(500).json({ error: err.message });
      if (userResults.length === 0) return res.status(401).json({ error: 'Invalid credentials' });
      const user = userResults[0];
      // Compare hashed password
      bcrypt.compare(password, user.password, (err, result) => {
        if (err) return res.status(500).json({ error: err.message });
        if (!result) return res.status(401).json({ error: 'Invalid credentials' });
        // Don't send password back to client
        delete user.password;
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
      res.json({ id: results.insertId, ...ticket });
    }
  );
});

app.put('/api/helpdesk/tickets/:id', (req, res) => {
  const { id } = req.params;
  const updates = req.body;

  const fields = Object.keys(updates).filter(key => updates[key] !== undefined);
  const values = fields.map(key => updates[key]);
  const setClause = fields.map(field => `${field} = ?`).join(', ');

  if (fields.length === 0) {
    return res.status(400).json({ error: 'No fields to update' });
  }

  pool.query(
    `UPDATE helpdesk_tickets SET ${setClause}, updated_at = NOW() WHERE id = ?`,
    [...values, id],
    (err, results) => {
      if (err) return res.status(500).json({ error: err.message });
      if (results.affectedRows === 0) {
        return res.status(404).json({ error: 'Ticket not found' });
      }
      res.json({ message: 'Ticket updated successfully' });
    }
  );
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
      res.json({ id: results.insertId, ...comment });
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
