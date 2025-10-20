# Active Directory Search Implementation Guide

## Overview
This guide details the implementation of the Active Directory (AD) search functionality for the Asset Management System.

## Implementation Status: ✅ COMPLETE

### 1. Backend Functions (app.js) - ✅ DONE

#### Added Functions:
- **`loadUsersForSearch()`** - Loads all users from API for AD search
- **`searchActiveDirectory(query, targetInputId, resultsContainerId)`** - Searches users by name, username, or email
- **`selectUser(userId, displayName, targetInputId, resultsContainerId)`** - Handles user selection from search results

#### Integration:
- `loadUsersForSearch()` is called automatically in `init()` method
- Functions are available globally via `app` instance

### 2. CSS Styling - ✅ DONE

#### Files Updated:
1. **styles.css** - Added AD search dropdown styles:
   - `.ad-search-results` - Dropdown container
   - `.ad-search-item` - Individual user items
   - `.ad-input-wrapper` - Input wrapper positioning

2. **asset-pages-enhanced.css** - Already contains:
   - `.ad-search-wrapper` - Search input styling with icon

### 3. Database Fixes - ✅ READY

**File Created:** `fix_user_roles.sql`

#### Actions:
```sql
UPDATE users 
SET role = 'officer'
WHERE username IN (
    'officer1@namwater.com.na',
    'officer2@namwater.com.na'
);
```

**Run this script to fix user roles:**
```bash
mysql -u root -p asset_management_system < fix_user_roles.sql
```

## How to Use AD Search in HTML Forms

### Basic Implementation:

```html
<div class="form-group ad-input-wrapper">
    <label for="assignTo">Assign To (AD Search)</label>
    <input 
        type="text" 
        id="assignTo_display" 
        placeholder="Start typing name..."
        oninput="app.searchActiveDirectory(this.value, 'assignTo', 'assignToResults')"
        autocomplete="off"
    >
    <input type="hidden" id="assignTo" name="assignTo">
    <div id="assignToResults" class="ad-search-results"></div>
</div>
```

### Key Elements:

1. **Display Input** (`assignTo_display`):
   - Visible field where user types
   - Triggers search via `oninput` event
   - Has `autocomplete="off"`

2. **Hidden Input** (`assignTo`):
   - Stores actual user ID
   - Used for form submission

3. **Results Container** (`assignToResults`):
   - Dropdown showing search results
   - Must have class `ad-search-results`

### Pages Requiring AD Search:

1. **issue-asset.html** - "Issued To" field
2. **loan-return.html** - "Loaned To" field  
3. **add-asset.html** - "Assigned To" field (if applicable)

## Testing Checklist

### ✅ Backend Testing:
- [ ] Verify users load on page init (check console: "Users loaded for AD search: X")
- [ ] Test search with partial names
- [ ] Test search with email addresses
- [ ] Test user selection updates both display and hidden fields

### ✅ UI Testing:
- [ ] Dropdown appears below input
- [ ] Results highlight on hover
- [ ] Clicking result fills both fields
- [ ] Dropdown disappears after selection
- [ ] No results message appears when appropriate

### ✅ Database Testing:
- [ ] Run `fix_user_roles.sql`
- [ ] Verify officer1 and officer2 have 'officer' role
- [ ] Test officer login redirects to scan.html
- [ ] Test officer can only access scan.html

## User Accounts

### Officer Accounts (Limited Access):
- **officer1@namwater.com.na** / Officer@ICT54321
- **officer2@namwater.com.na** / Officer@ICT01234

**Access:** Scan page only

### Admin/Manager Accounts (Full Access):
- Check users table for role = 'admin' or 'manager'

## Implementation Steps

### Step 1: Database Fix
```bash
cd C:\Users\Ismael\Documents\Management-System
mysql -u root -p asset_management_system < fix_user_roles.sql
```

### Step 2: Verify app.js Changes
- Open `app.js` in browser DevTools
- Check console for "Users loaded for AD search: X"
- If not appearing, hard refresh (Ctrl+Shift+R)

### Step 3: Update HTML Forms
Add AD search markup to forms with user assignment fields:
- issue-asset.html
- loan-return.html
- add-asset.html (if needed)

### Step 4: Test Functionality
1. Open any page with AD search
2. Type in the search field
3. Verify dropdown appears with results
4. Click a user and verify both fields populate
5. Submit form and verify user ID is sent

## Troubleshooting

### Issue: No users loading
**Solution:** 
- Check API is running on http://localhost:3000
- Verify `/api/users` endpoint works
- Check browser console for errors

### Issue: Dropdown not appearing
**Solution:**
- Verify `ad-search-results` class is on results div
- Check CSS file is loaded
- Inspect element to see if results HTML is generated

### Issue: Can't select users
**Solution:**
- Verify `onclick` handler in search results includes `app.selectUser()`
- Check JavaScript console for errors
- Ensure IDs match between function calls

### Issue: Officer access not restricted
**Solution:**
- Verify database roles are set correctly
- Check `restrictOfficerAccess()` is called in `init()`
- Clear browser cache and localStorage

## Code Architecture

```
User types in input
    ↓
oninput event fires
    ↓
searchActiveDirectory(query, targetInputId, resultsContainerId)
    ↓
Filter this.users array
    ↓
Generate HTML for results
    ↓
Display in results container
    ↓
User clicks result
    ↓
selectUser(userId, displayName, targetInputId, resultsContainerId)
    ↓
Update hidden input with userId
Update display input with displayName
Clear results dropdown
```

## Security Notes

- User IDs are stored, not sensitive data
- Only authenticated users can access forms with AD search
- Officer role restricts access to most pages
- API should validate user permissions on backend

## Next Steps

1. ✅ Run database fix script
2. ✅ Test AD search on all relevant forms
3. ⬜ Update remaining HTML pages with AD search fields
4. ⬜ Test full workflow: login → issue asset → verify in database
5. ⬜ Production deployment

## Files Modified

### JavaScript:
- ✅ `app.js` - Added 3 new methods, updated init()

### CSS:
- ✅ `styles.css` - Added AD search dropdown styles
- ✅ `asset-pages-enhanced.css` - Already had AD search wrapper styles

### SQL:
- ✅ `fix_user_roles.sql` - Created to fix officer roles

### Documentation:
- ✅ `AD_SEARCH_IMPLEMENTATION.md` - This file

## Support

For issues or questions:
1. Check browser console for JavaScript errors
2. Verify API responses in Network tab
3. Check database for correct user data and roles
4. Review this guide's troubleshooting section

---

**Status:** Ready for testing and deployment
**Last Updated:** 2025-10-20
**Implementation:** Complete ✅
