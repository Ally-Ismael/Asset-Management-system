# NamWater IT Help Desk System - User Guide

## Overview
The new IT Help Desk system is a comprehensive ticketing solution integrated with your Asset Management System, similar to Spiceworks functionality.

## Accessing the Help Desk
- Navigate to: **http://localhost:3000/helpdesk-new.html**
- Login required (uses your existing system credentials)
- All authenticated users can create and view tickets
- IT Admins (Tjivikua, Veronika, AssetmanagementAD) can manage tickets

## Features

### 1. **Dashboard & Statistics**
- Real-time ticket statistics (Total, Open, In Progress, Resolved)
- Visual representation with colored stat cards
- Automatic updates when tickets change

### 2. **Create New Tickets**
- Click "+ New Ticket" button
- Fill in required fields:
  - **Subject**: Brief description of the issue
  - **Description**: Detailed explanation
  - **Priority**: Low, Medium, High, Urgent
  - **Category**: Hardware, Software, Network, Email, Access, Other
  - **Subcategory** (optional): Specific type (e.g., Printer, VPN, Password Reset)
- Auto-generated ticket number (TK-XXXXXXXX)
- Automatically set to "Open" status

### 3. **View All Tickets**
- Cards display with color-coded priority borders:
  - 🔴 **Red** = Urgent
  - 🟠 **Orange** = High
  - 🟡 **Yellow** = Medium
  - 🟢 **Green** = Low
- Each card shows:
  - Ticket number
  - Status badge (color-coded)
  - Priority badge
  - Subject
  - Description preview
  - Creator, Category, Assignee, Date

### 4. **Filter & Search**
- **Status Filter**: Open, In Progress, Waiting for User, Resolved, Closed
- **Priority Filter**: Urgent, High, Medium, Low
- **Category Filter**: Hardware, Software, Network, Email, Access, Other
- **Search Box**: Search by ticket number, subject, or description
- Filters work in combination

### 5. **Ticket Details**
Click any ticket card to view full details:

**Information Panel:**
- Current status with badge
- Priority level
- Category and subcategory
- Creator and assignee
- Creation and last update timestamps
- Full description

**Comments Section:**
- View all comments with timestamps
- Add new comments (all users)
- Comments show author name and date

**Admin Actions** (for IT Staff only):
- **Change Status**: Update ticket status
- **Assign Ticket**: Assign to IT admin users
- Status options: Open → In Progress → Waiting for User → Resolved → Closed

### 6. **User Roles & Permissions**

**All Users Can:**
- Create new tickets
- View all tickets
- Add comments to tickets
- Filter and search tickets

**IT Admins Can** (Tjivikua, Veronika, AssetmanagementAD):
- Everything above, plus:
- Update ticket status
- Assign tickets to themselves or other IT staff
- Close tickets

## Status Workflow

```
Open → In Progress → Waiting for User → Resolved → Closed
     ↓                                         ↑
     └─────────────────────────────────────────┘
```

1. **Open**: New ticket, awaiting IT attention
2. **In Progress**: IT staff is actively working on it
3. **Waiting for User**: Pending user response or action
4. **Resolved**: Issue fixed, awaiting confirmation
5. **Closed**: Ticket completed and archived

## Priority Levels

- **Urgent** 🔴: System down, critical business impact
- **High** 🟠: Major functionality affected, work impeded
- **Medium** 🟡: Standard request, moderate impact
- **Low** 🟢: Minor issue, enhancement request

## Categories

- **Hardware**: Physical devices, peripherals, equipment
- **Software**: Applications, programs, licenses
- **Network**: Connectivity, VPN, Wi-Fi issues
- **Email**: Outlook, email configuration, distribution lists
- **Access**: Permissions, passwords, account access
- **Other**: Anything else not covered above

## Tips for Users

### Creating Effective Tickets:
1. Use clear, descriptive subjects
2. Provide detailed descriptions with:
   - What you were trying to do
   - What happened instead
   - Error messages (if any)
   - Steps to reproduce
3. Set appropriate priority (don't mark everything as Urgent!)
4. Choose the correct category
5. Add screenshots or details in comments if needed

### Following Up:
- Check your ticket status regularly
- Respond promptly when status is "Waiting for User"
- Add comments with additional information if needed
- Confirm resolution before ticket is closed

## For IT Staff

### Best Practices:
1. **Triage**: Review new tickets daily, set priorities
2. **Assign**: Assign tickets to appropriate team members
3. **Update**: Keep status current throughout lifecycle
4. **Communicate**: Use comments to update users on progress
5. **Close**: Only close after confirming issue is resolved

### Ticket Management:
- Use "In Progress" when actively working
- Use "Waiting for User" when blocked on user action
- Use "Resolved" when fix is deployed (before closing)
- Add detailed comments about resolution steps
- Reassign if expertise needed from another team member

## Integration with Asset Management

The help desk is fully integrated with your existing system:
- Same user accounts and authentication
- Unified navigation
- Access from main dashboard
- Consistent look and feel

## Technical Details

### Database Tables:
- `helpdesk_tickets`: All ticket information
- `helpdesk_comments`: Ticket comments and updates
- Links to `users` table for creators and assignees

### API Endpoints:
- `GET /api/helpdesk/tickets` - List all tickets
- `POST /api/helpdesk/tickets` - Create new ticket
- `PUT /api/helpdesk/tickets/:id` - Update ticket
- `GET /api/helpdesk/comments/:ticketId` - Get comments
- `POST /api/helpdesk/comments` - Add comment

## Troubleshooting

**Issue**: Can't see New Ticket button
- **Solution**: Ensure you're logged in with valid credentials

**Issue**: Can't update ticket status
- **Solution**: Only IT admins can change status. Contact Tjivikua, Veronika, or use AssetmanagementAD account

**Issue**: Tickets not loading
- **Solution**: Check that server is running (npm start), verify database connection

**Issue**: Comments not appearing
- **Solution**: Refresh the ticket details page, check console for errors

## Future Enhancements

Planned features:
- Email notifications for ticket updates
- File attachments
- SLA tracking and escalation
- Knowledge base integration
- Ticket templates
- Advanced reporting and analytics
- Mobile app

## Support

For help with the Help Desk system itself:
- Contact IT Admin team (Tjivikua/Veronika)
- Email: HelpDeskIT@namwater.com.na
- Or create a ticket about the help desk system!

---

**System Version**: 2.0
**Last Updated**: January 2025
**Database**: MariaDB
**Backend**: Node.js + Express
**Frontend**: Vanilla JavaScript
