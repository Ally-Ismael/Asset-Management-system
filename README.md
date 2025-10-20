# Asset Management System

A modern, responsive web application for managing company assets and IT help desk operations, built with HTML, CSS, and JavaScript. This application allows users to track assets, manage check-ins and check-outs, generate reports, manage user accounts, and handle entrance/exit logging for company and personal PCs.

## Features

### 🔐 User Management
- Pre-provisioned authentication (no self-registration)
- Role-based access control (Admin, Officer, Viewer)
- User profile management
- Password change (self-service)
- **Special accounts:**  
  - louwS@namwater.com.na / ICT12345678 (Admin, Shadie)  
  - tjivikuaM@namwater.com.na / ICT87654321 (Admin, Tjivikua)  
  - shihepoV@namwater.com.na / ICT87654321 (Admin, Veronika)  
  - AssetmanagementAD / NamwaterassetM@654321 (Admin)  
  - officer1@namwater.com.na / Officer@ICT54321 (Officer)  
  - officer2@namwater.com.na / Officer@ICT01234 (Officer)

### 📦 Asset Management
- Add, view, and manage company assets
- Asset categorization (Laptop, Desktop, Monitor, Printer, Phone, Tablet, Car, Mouse, Servers, Switches, Dockstation, TP-Link, Bags, etc.)
- Asset status tracking (Available, Checked Out, Issued, Loaned)
- Asset assignment to users (with AD search UI)
- **Purchase Date** field (replaces Purchase Order Number)

### 📊 Scanning System & Entrance Register
- Check-in and check-out functionality for assets
- Real-time asset status updates
- Location tracking
- Transaction history
- Scanner-friendly input (Enter submits)
- **Entrance Scan:**  
  - Officers log in and see only the scan UI  
  - Scan company or personal PCs at building entrance/exit  
  - For company PCs: scan asset number, auto-pull employee and asset info  
  - For personal PCs: manual entry of employee name and laptop brand/type  
  - Check In/Out with automatic date-time logging  
  - Daily, weekly, monthly, yearly, and all-time reports  
  - Export logs to CSV  
  - Veronika and AssetmanagementAD see scan as a Quick Action on their dashboard

### 📈 Reporting & Analytics
- Asset summary reports
- Transaction reports with date filtering
- User activity reports
- Asset status reports
- Individual user and individual asset reports
- System logs
- **Entrance logs reports** (by period, group, or single item)
- Help Desk reports
- Export functionality (CSV)

### 📨 Help Desk & Ticketing
- Ticketing system for IT requests and problems
- Users send emails to HelpDeskIT@namwater.com.na, which appear as tickets
- Tickets have columns: ticket number, status, assignee, etc.
- Shadie assigns tickets to responsible IT staff
- IT staff respond to tickets, and responses are sent to the original sender with the ticket number
- Communication and status tracking for each ticket

### 🎨 Modern UI/UX
- Responsive design for all devices
- Modern gradient design
- Interactive elements and animations
- Clean, professional interface

## Technology Stack

- **Frontend**: HTML5, CSS3, JavaScript (ES6+)
- **Storage**: Browser LocalStorage
- **No Backend Required**: Pure client-side application
- **No Dependencies**: No external libraries or frameworks

## Getting Started

### Prerequisites
- A modern web browser (Chrome, Firefox, Safari, Edge)
- No server setup required

### Installation
1. Download or clone the project files
2. Open `index.html` in your web browser
3. Start using the application!

### First Time Setup
1. Login with one of the provisioned accounts:
   - louwS@namwater.com.na / ICT12345678
   - tjivikuaM@namwater.com.na / ICT87654321
   - shihepoV@namwater.com.na / ICT87654321
   - AssetmanagementAD / NamwaterassetM@654321
   - officer1@namwater.com.na / Officer@ICT54321
   - officer2@namwater.com.na / Officer@ICT01234
2. Add some assets to the system (admins only)
3. Start tracking asset check-ins and check-outs
4. Officers use the scan interface for entrance/exit logging

## File Structure

```
asset-management-system/
├── index.html              # Home page
├── login.html              # Login page
├── dashboard.html          # Main dashboard
├── scan.html               # Entrance scan page (officers only, quick action for Veronika/AssetmanagementAD)
├── add-asset.html          # Add new assets
├── issue-asset.html        # Issue asset to user
├── loan-return.html        # Loan and return assets
├── reports.html            # Reports and analytics (including entrance logs)
├── users.html              # User management (legacy)
├── styles.css              # Main stylesheet
├── app.js                  # Main JavaScript application
└── README.md               # This file
```

## Usage Guide

### For Regular Users
1. **Login**: Use your username and password to access the system
2. **Dashboard**: View your assigned assets and recent activity
3. **Scan Assets**: Check in or check out assets using the scan functionality
4. **View Reports**: Access transaction history and asset status

### For Administrators (Shadie, Tjivikua, Veronika, AssetmanagementAD)
1. **User Management**: Add, edit, and manage user accounts
2. **Asset Management**: Add new assets and assign them to users
3. **Reports**: Generate comprehensive reports on system usage
4. **System Monitoring**: Track all transactions and user activity
5. **Help Desk**: Assign and manage IT tickets

### For Officers (Entrance)
1. **Login**: Use your officer credentials
2. **Scan UI**: Scan company or personal PCs at entrance/exit
3. **Check In/Out**: Record and verify asset movement
4. **View/Export Logs**: Generate and export entrance logs as needed

### For Veronika & AssetmanagementAD
- See "Entrance Scan" as a Quick Action on the dashboard for easy access

## Data Storage

All data is stored locally in the browser's localStorage. This means:
- ✅ No server required
- ✅ Works offline
- ✅ Fast performance
- ⚠️ Data is browser-specific
- ⚠️ Data is lost if browser data is cleared

## Security Features

- Password hashing (Base64 encoding for demo purposes)
- Session management
- Input validation
- XSS protection through proper HTML escaping
- Role-based access control for all sensitive actions

## Browser Compatibility

- Chrome 60+
- Firefox 55+
- Safari 12+
- Edge 79+

## Customization

### Adding New Asset Types
Edit the asset type options in `add-asset.html`, `issue-asset.html`, and `reports.html`:

```html
<option value="new-type">New Asset Type</option>
```

### Modifying Styles
All styling is in `styles.css`.

### Adding New Features
The main application logic is in `app.js`. The `AssetManagementSystem` class contains all the core functionality.

## Troubleshooting

### Common Issues

1. **Data not persisting**: Ensure localStorage is enabled in your browser
2. **Forms not working**: Check that JavaScript is enabled
3. **Styling issues**: Clear browser cache and reload the page

### Browser Console Errors
If you encounter JavaScript errors, check the browser console (F12) for detailed error messages.

## Future Enhancements

- [ ] Real backend with database and AD (LDAP) integration
- [ ] Real-time notifications
- [ ] Barcode/QR code scanning via WebUSB / native bridge
- [ ] Mobile app version
- [ ] Advanced reporting with charts
- [ ] Email notifications
- [ ] Backup and restore functionality
- [ ] Multi-language support

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

This project is open source and available under the [MIT License](LICENSE).

## Support

For support or questions, please open an issue in the repository or contact the development team.

---

**Note**: This is a demonstration application. For production use, consider implementing proper security measures, database storage, and server-side validation."# Management-System"
"# Asset-Management-system" 
"# Asset-Management-system" 
