-- Fix User Roles for Officer Accounts
-- This script updates the role field for the two officer accounts

-- Update the two officers to have 'officer' role
UPDATE users 
SET role = 'officer'
WHERE username IN (
    'officer1@namwater.com.na',
    'officer2@namwater.com.na'
);

-- Verify the changes
SELECT id, username, firstname, surname, role, email 
FROM users 
WHERE username IN ('officer1@namwater.com.na', 'officer2@namwater.com.na');

-- Show all users by role
SELECT role, COUNT(*) as count 
FROM users 
GROUP BY role;

-- Display all users for reference
SELECT id, username, firstname, surname, role, email 
FROM users 
ORDER BY role, username;
