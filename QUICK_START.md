# Quick Start Guide - Asset Management System

## 🚀 Get Started in 3 Steps

### Step 1: Fix Database Roles (1 minute)
```bash
cd C:\Users\Ismael\Documents\Management-System
mysql -u root -p asset_management_system < fix_user_roles.sql
```
**What it does:** Sets correct 'officer' role for officer1 and officer2

---

### Step 2: Start Your Backend (if not running)
```bash
# Navigate to your backend folder and start the API
node server.js
# OR
npm start
```
**Verify it's working:**
```bash
curl http://localhost:3000/api/users
```

---

### Step 3: Test the System

#### Test 1: Officer Login (Scan Only)
1. Open browser to your application URL
2. Login as: `officer1@namwater.com.na` / `Officer@ICT54321`
3. ✅ Should redirect to scan.html automatically
4. ✅ Navigation should be hidden
5. Try to manually visit dashboard_updated.html
6. ✅ Should redirect back to scan.html

#### Test 2: Admin Login (Full Access)
1. Login as: `shihepoV@namwater.com.na` (Veronika)
2. ✅ Should see dashboard with "Scan Asset" button
3. ✅ All navigation links visible
4. Click "Scan Asset" quick action
5. ✅ Opens scan.html

#### Test 3: Scan Functionality
**Company PC:**
1. On scan page, select "Company PC" (default)
2. Enter an asset number from your database
3. Click "Check In"
4. ✅ Should see success message
5. ✅ Logs table updates at bottom

**Personal PC:**
1. Select "Personal PC" radio button
2. ✅ Manual fields appear
3. Fill in: Employee Name, Laptop Brand
4. Click "Check In"
5. ✅ Success message appears

#### Test 4: AD Search
1. Go to issue-asset.html or loan-return.html
2. Find the "Assign To" or "Issued To" field
3. Start typing a user's name
4. ✅ Dropdown appears with matching users
5. Click a user from dropdown
6. ✅ Field populates with user ID

#### Test 5: Reports & Export
1. On scan.html, scroll to "Entrance Logs" section
2. Change period dropdown (Today, This Week, etc.)
3. ✅ Logs filter correctly
4. Click "Export Logs (CSV)"
5. ✅ CSV file downloads

---

## 📋 Quick Reference

### User Accounts

| Username | Password | Role | Access |
|----------|----------|------|--------|
| officer1@namwater.com.na | Officer@ICT54321 | Officer | Scan only |
| officer2@namwater.com.na | Officer@ICT01234 | Officer | Scan only |
| shihepoV@namwater.com.na | (your password) | Admin/Manager | Full access |
| AssetmanagementAD | (your password) | Admin | Full access |

### Key Pages

| Page | URL | Who Can Access |
|------|-----|----------------|
| Login | login.html | Everyone |
| Dashboard | dashboard_updated.html | Admins only |
| Scan | scan.html | Officers + Admins |
| Add Asset | add-asset.html | Admins only |
| Issue Asset | issue-asset.html | Admins only |
| Loan/Return | loan-return.html | Admins only |
| Reports | reports.html | Admins only |
| Help Desk | helpdesk-new.html | Admins only |

---

## 🔧 Troubleshooting

### Problem: Officer can access dashboard
**Fix:** Run `fix_user_roles.sql` script  
**Verify:** 
```sql
SELECT username, role FROM users WHERE username LIKE 'officer%';
```
Should show 'officer' for both accounts.

### Problem: "Users loaded for AD search: 0"
**Fix:** Check API is running and returning users  
**Verify:**
```bash
curl http://localhost:3000/api/users
```

### Problem: Company PC info not auto-filling
**Fix:** Ensure assets exist in database  
**Verify:**
```sql
SELECT * FROM assets LIMIT 5;
```

### Problem: Logs not appearing
**Fix:** Check browser localStorage  
**Check:** Browser console → Application → Local Storage → entranceLogs

---

## 📱 Browser Console Checks

Open browser DevTools (F12) → Console tab

**Should see:**
- ✅ "Users loaded for AD search: X" (where X is number of users)
- ❌ No red error messages

**If you see errors:**
1. Check API is running
2. Verify correct API URL in app.js (line 10: `this.apiBase`)
3. Check database connection

---

## ✅ Success Indicators

Your system is working correctly if:

- [x] Officers redirect to scan page on login
- [x] Officers can't access other pages
- [x] Admins see full dashboard with quick actions
- [x] "Scan Asset" button visible for admins
- [x] AD search dropdown shows users when typing
- [x] Company PC scan auto-fills employee info
- [x] Personal PC scan saves manual entries
- [x] Logs table updates after check-in/out
- [x] CSV export downloads file
- [x] Reports filter by date period correctly

---

## 📁 Important Files

### Must Review:
- **IMPLEMENTATION_STATUS.md** - Complete system overview
- **AD_SEARCH_IMPLEMENTATION.md** - AD search details
- **SCAN_FUNCTIONALITY_SUMMARY.md** - Full scan documentation

### Must Execute:
- **fix_user_roles.sql** - Database role corrections

### Core Application:
- **app.js** - Main JavaScript logic
- **styles.css** - Global styling
- **asset-pages-enhanced.css** - Asset page styles

---

## 🎯 Next Steps After Testing

1. **If everything works:**
   - Deploy to production server
   - Train users on new features
   - Monitor for issues

2. **If issues found:**
   - Check relevant documentation file
   - Review browser console errors
   - Verify API responses in Network tab
   - Check database data

3. **For production:**
   - Consider moving entrance logs to database
   - Implement proper password hashing (bcrypt)
   - Set up regular database backups
   - Configure SSL/HTTPS
   - Review security settings

---

## 💡 Tips

- **For Officers:** System is designed to be simple - just scan and go
- **For Admins:** Use dashboard quick actions for fast access
- **For Testing:** Use browser incognito mode to test different users
- **For Debugging:** Keep browser console open to see errors
- **For Data:** Check localStorage for client-side data (logs)

---

## 🆘 Need Help?

1. **Check documentation:**
   - IMPLEMENTATION_STATUS.md (overview)
   - AD_SEARCH_IMPLEMENTATION.md (AD search)
   - SCAN_FUNCTIONALITY_SUMMARY.md (scan system)

2. **Check browser console:**
   - Look for error messages
   - Verify "Users loaded" message

3. **Check API:**
   - Verify backend is running
   - Test endpoints with curl

4. **Check database:**
   - Verify user roles are correct
   - Ensure assets exist
   - Check data integrity

---

**Status:** Ready to test ✅  
**Time to complete:** ~5-10 minutes  
**Last updated:** 2025-10-20

---

## 🎉 You're All Set!

Your Asset Management System has:
- ✅ Modern UI with beautiful gradients
- ✅ Role-based access control
- ✅ Full entrance scan system
- ✅ Active Directory search
- ✅ Complete asset management
- ✅ Comprehensive reporting
- ✅ IT helpdesk integration

**Start testing now and enjoy your new system!** 🚀
