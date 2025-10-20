-- ============================================
-- Database Fixes for Asset Management System
-- ============================================
-- Run these SQL commands to fix alignment issues
-- ============================================

USE asset_management_system;

-- ============================================
-- 1. FIX USER ROLES (CRITICAL)
-- ============================================
-- Officers currently have empty role ''
-- This fix sets them to 'officer' role

UPDATE users 
SET role = 'officer' 
WHERE username IN ('officer1@namwater.com.na', 'officer2@namwater.com.na');

-- Verify the fix
SELECT id, username, role, email 
FROM users 
WHERE username LIKE 'officer%';

-- Expected result:
-- id=5, username='officer1@namwater.com.na', role='officer'
-- id=6, username='officer2@namwater.com.na', role='officer'

-- ============================================
-- 2. ADD MISSING ASSET FIELDS (OPTIONAL)
-- ============================================
-- The following fields exist in DB but may need defaults
-- These are already in the schema, just documenting them:

-- purchase_date (DATE)
-- condition_status (ENUM: 'excellent','good','fair','poor','damaged')
-- warranty_expiry (DATE)
-- cost (DECIMAL(10,2))
-- supplier (VARCHAR(255))

-- No schema changes needed - fields already exist!

-- ============================================
-- 3. VERIFY DATABASE STRUCTURE
-- ============================================

-- Check assets table structure
DESCRIBE assets;

-- Check users table structure
DESCRIBE users;

-- Check entrance_exit_logs table structure
DESCRIBE entrance_exit_logs;

-- Check helpdesk_tickets table structure
DESCRIBE helpdesk_tickets;

-- ============================================
-- 4. CHECK DATA INTEGRITY
-- ============================================

-- Count users by role
SELECT role, COUNT(*) as count 
FROM users 
GROUP BY role;

-- Expected:
-- admin: 4 (Shadie, Tjivikua, AssetmanagementAD, Veronika)
-- officer: 2 (officer1, officer2)

-- Count assets by status
SELECT status, COUNT(*) as count 
FROM assets 
GROUP BY status;

-- Count tickets by status
SELECT status, COUNT(*) as count 
FROM helpdesk_tickets 
GROUP BY status;

-- ============================================
-- 5. CLEAN UP OLD DATA (OPTIONAL)
-- ============================================

-- Remove any test/invalid data if needed
-- DELETE FROM assets WHERE asset_number LIKE 'TEST%';
-- DELETE FROM helpdesk_tickets WHERE subject LIKE '%test%';

-- ============================================
-- 6. ADD SAMPLE DATA (OPTIONAL)
-- ============================================

-- Add sample asset categories
INSERT IGNORE INTO asset_categories (name, description) VALUES
('IT Equipment', 'Computers, laptops, and IT devices'),
('Office Equipment', 'Printers, scanners, and office devices'),
('Vehicles', 'Company cars and vehicles'),
('Networking', 'Switches, routers, and network equipment');

-- Add sample locations
INSERT IGNORE INTO locations (name, description) VALUES
('Head Office', 'Main office building'),
('Oshakati Branch', 'Oshakati regional office'),
('Windhoek Office', 'Windhoek branch'),
('IT Department', 'IT department office');

-- Add sample suppliers
INSERT IGNORE INTO suppliers (name, contact_person, email, phone) VALUES
('Tech Solutions Namibia', 'John Doe', 'info@techsolutions.com.na', '+264 61 123456'),
('Office Supplies Ltd', 'Jane Smith', 'sales@officesupplies.com.na', '+264 61 234567'),
('Vehicle Dealers', 'Mike Johnson', 'sales@vehicles.com.na', '+264 61 345678');

-- ============================================
-- 7. CREATE USEFUL VIEWS (OPTIONAL)
-- ============================================

-- View for all active assets with user info
CREATE OR REPLACE VIEW v_active_assets AS
SELECT 
    a.id,
    a.asset_number,
    a.type,
    a.description,
    a.status,
    a.location,
    a.condition_status,
    CONCAT(u.firstname, ' ', u.surname) as assigned_to_name,
    u.email as assigned_to_email,
    a.purchase_date,
    a.warranty_expiry,
    a.cost,
    a.created_at
FROM assets a
LEFT JOIN users u ON a.assigned_to = u.id
WHERE a.status != 'retired';

-- View for open helpdesk tickets
CREATE OR REPLACE VIEW v_open_tickets AS
SELECT 
    t.id,
    t.ticket_number,
    t.subject,
    t.status,
    t.priority,
    t.category,
    CONCAT(creator.firstname, ' ', creator.surname) as created_by_name,
    creator.email as creator_email,
    CONCAT(assignee.firstname, ' ', assignee.surname) as assigned_to_name,
    t.created_at
FROM helpdesk_tickets t
LEFT JOIN users creator ON t.created_by = creator.id
LEFT JOIN users assignee ON t.assigned_to = assignee.id
WHERE t.status IN ('open', 'in_progress', 'waiting_for_user');

-- View for recent entrance/exit activities
CREATE OR REPLACE VIEW v_recent_entrance_logs AS
SELECT 
    el.id,
    el.asset_number,
    el.laptop_type,
    el.employee_name,
    el.laptop_brand,
    el.action,
    el.timestamp,
    el.officer_name,
    el.location
FROM entrance_exit_logs el
WHERE DATE(el.timestamp) >= DATE_SUB(CURDATE(), INTERVAL 7 DAY)
ORDER BY el.timestamp DESC;

-- ============================================
-- 8. CREATE INDEXES FOR PERFORMANCE (OPTIONAL)
-- ============================================

-- Additional indexes for better query performance
-- (Most indexes already exist in the schema)

-- Index on asset condition_status for filtering
CREATE INDEX IF NOT EXISTS idx_condition_status ON assets(condition_status);

-- Index on helpdesk resolution date
CREATE INDEX IF NOT EXISTS idx_resolved_at ON helpdesk_tickets(resolved_at);

-- ============================================
-- 9. VERIFY ALL FIXES
-- ============================================

-- Final verification query
SELECT 
    'User Roles' as check_item,
    COUNT(*) as count,
    'Should be 2' as expected
FROM users 
WHERE role = 'officer'
UNION ALL
SELECT 
    'Admin Users' as check_item,
    COUNT(*) as count,
    'Should be 4' as expected
FROM users 
WHERE role = 'admin'
UNION ALL
SELECT 
    'Total Assets' as check_item,
    COUNT(*) as count,
    'Check actual count' as expected
FROM assets
UNION ALL
SELECT 
    'Total Tickets' as check_item,
    COUNT(*) as count,
    'Check actual count' as expected
FROM helpdesk_tickets;

-- ============================================
-- COMPLETION MESSAGE
-- ============================================

SELECT '✅ Database fixes completed!' as status,
       'Run the verification queries above to confirm' as next_step;

-- ============================================
-- END OF FIX SCRIPT
-- ============================================
