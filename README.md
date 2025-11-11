# Online Library Management System

A comprehensive web-based library management system built with HTML, CSS, JavaScript, and SQL. This system allows librarians to manage books, members, and transactions efficiently.

## Features

### 📚 Book Management
- Add, edit, and delete books
- Track book availability and quantities
- Search books by title, author, or ISBN
- Categorize books by genre
- Real-time availability status

### 👥 Member Management
- Register new library members
- Edit member information
- Search members by name or ID
- Track member activity

### 📋 Transaction Management
- Issue books to members
- Return books and update availability
- Track due dates and overdue books
- View transaction history

### 📊 Reports & Analytics
- Total books and members count
- Currently issued books
- Overdue books tracking
- Monthly statistics visualization

## Technology Stack

- **Frontend**: HTML5, CSS3, JavaScript (ES6+)
- **Database**: MySQL
- **Icons**: Font Awesome
- **Responsive Design**: CSS Grid and Flexbox

## File Structure

```
library-management-system/
├── index.html          # Main application interface
├── styles.css          # Styling and responsive design
├── script.js           # JavaScript functionality
├── database.sql        # Database schema and sample data
├── image.html          # Additional page (if needed)
└── README.md           # Project documentation
```

## Installation & Setup

### 1. Frontend Setup
1. Clone or download the project files
2. Open `index.html` in a modern web browser
3. The system will work with sample data stored in JavaScript

### 2. Database Setup (Optional)
1. Install MySQL server
2. Run the `database.sql` script to create the database structure
3. The script includes:
   - Database schema creation
   - Sample data insertion
   - Indexes for performance
   - Views for common queries
   - Stored procedures for operations

```sql
-- Run in MySQL
source database.sql;
```

## Usage Guide

### Getting Started
1. Open `index.html` in your web browser
2. Navigate through different sections using the tab menu:
   - **Books**: Manage library inventory
   - **Members**: Handle member registrations
   - **Transactions**: Issue and return books
   - **Reports**: View statistics and analytics

### Managing Books
1. Click "Add Book" to register new books
2. Fill in book details (title, author, ISBN, category, quantity)
3. Use the search bar to find specific books
4. Edit or delete books using the action buttons

### Managing Members
1. Click "Add Member" to register new library members
2. Enter member details (name, email, phone, address)
3. Search for members using the search functionality
4. Edit member information as needed

### Processing Transactions
1. **Issue Book**: Select member and available book, set due date
2. **Return Book**: Click return button on issued books
3. System automatically updates book availability
4. Overdue books are highlighted in red

### Viewing Reports
- Dashboard shows key metrics at a glance
- Track total books, members, and current issues
- Monitor overdue books for follow-up

## Database Schema

### Main Tables
- **books**: Store book information and availability
- **members**: Member registration and contact details
- **transactions**: Book issue/return records
- **categories**: Book categorization
- **authors**: Author information
- **fines**: Fine management for overdue books

### Key Features
- Foreign key relationships for data integrity
- Indexes for improved query performance
- Views for complex queries
- Stored procedures for common operations
- Triggers for automatic updates

## Customization

### Adding New Book Categories
Edit the category dropdown in `index.html`:
```html
<select id="bookCategory" required>
    <option value="Your Category">Your Category</option>
</select>
```

### Modifying Due Date Period
Change the default due date in `script.js`:
```javascript
// Change 30 to desired number of days
const dueDate = new Date(today.getTime() + (30 * 24 * 60 * 60 * 1000));
```

### Styling Customization
Modify `styles.css` to change:
- Color scheme
- Layout and spacing
- Typography
- Responsive breakpoints

## Browser Compatibility

- Chrome 60+
- Firefox 55+
- Safari 12+
- Edge 79+
- Mobile browsers (iOS Safari, Chrome Mobile)

## Future Enhancements

- [ ] Backend API integration (Node.js/PHP)
- [ ] User authentication and roles
- [ ] Email notifications for due dates
- [ ] Barcode scanning for books
- [ ] Advanced reporting with charts
- [ ] Mobile app development
- [ ] Integration with external book databases

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

This project is open source and available under the [MIT License](LICENSE).

## Support

For questions or issues:
1. Check the documentation
2. Review the code comments
3. Test with sample data
4. Ensure browser compatibility

## Screenshots

The system includes:
- Clean, modern interface
- Responsive design for all devices
- Intuitive navigation
- Real-time data updates
- Professional styling with smooth animations

---

**Note**: This is a frontend-only implementation with JavaScript data storage. For production use, integrate with a backend server and database system.