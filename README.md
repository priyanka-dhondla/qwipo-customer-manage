# Customer Management System

A full-stack web application built with React.js, Node.js, Express.js, and SQLite for managing customers and their multiple addresses with comprehensive CRUD operations.

## 🚀 Features

### Customer Management

- ✅ Create new customers with validation
- ✅ View customer details and profiles
- ✅ Update customer information
- ✅ Delete customer records with confirmation
- ✅ Search customers by name, email, or phone
- ✅ Advanced filtering by city, state, and PIN code
- ✅ Pagination with customizable page sizes
- ✅ Sorting options (name, email, phone, creation date)

### Address Management

- ✅ Add multiple addresses per customer
- ✅ Set primary address for each customer
- ✅ Edit and delete addresses
- ✅ Address validation (PIN code format, required fields)
- ✅ Visual indicators for customers with single/multiple addresses

### Advanced Features

- ✅ Responsive design for mobile and desktop
- ✅ Real-time search and filtering
- ✅ Client-side and server-side validation
- ✅ Comprehensive error handling
- ✅ Loading states and user feedback
- ✅ Clean, modern UI with Tailwind CSS
- ✅ RESTful API architecture

## 🛠️ Tech Stack

### Frontend

- **React 18** - Modern React with hooks
- **TypeScript** - Type safety and better development experience
- **React Router DOM** - Client-side routing
- **React Hook Form** - Form handling with validation
- **React Query** - Server state management and caching
- **Tailwind CSS** - Utility-first CSS framework
- **Lucide React** - Beautiful icons
- **Yup** - Schema validation

### Backend

- **Node.js** - JavaScript runtime
- **Express.js** - Web application framework
- **SQLite3** - Lightweight database
- **Joi** - Server-side validation
- **CORS** - Cross-origin resource sharing
- **Helmet** - Security middleware
- **Morgan** - HTTP request logger

## 📋 Prerequisites

Before running this application, make sure you have the following installed:

- **Node.js** (version 16 or higher)
- **npm** (comes with Node.js)

## 🚀 Installation & Setup

### 1. Clone the Repository

```bash
git clone <repository-url>
cd customer-management-system
```

### 2. Install Dependencies

```bash
# Install frontend dependencies
npm install

# Install backend dependencies
cd server
npm install
cd ..
```

### 3. Start the Application

```bash
# Start both frontend and backend concurrently
npm run dev
```

This will start:

- **Frontend**: http://localhost:5173
- **Backend**: http://localhost:5000

### Alternative: Start Services Separately

```bash
# Terminal 1 - Start backend server
npm run server

# Terminal 2 - Start frontend development server
npm run client
```

## 📁 Project Structure

```
customer-management-system/
├── src/                          # Frontend source code
│   ├── components/               # Reusable React components
│   │   ├── Layout.tsx           # Main layout wrapper
│   │   ├── CustomerCard.tsx     # Customer display card
│   │   ├── SearchFilters.tsx    # Search and filter component
│   │   └── Pagination.tsx       # Pagination component
│   ├── pages/                   # Page components
│   │   ├── CustomerList.tsx     # Customer listing page
│   │   ├── CustomerForm.tsx     # Customer create/edit form
│   │   ├── CustomerDetail.tsx   # Customer detail view
│   │   └── AddressForm.tsx      # Address create/edit form
│   ├── services/                # API services
│   │   └── api.ts              # API client and types
│   ├── App.tsx                 # Main App component
│   └── main.tsx                # Application entry point
├── server/                      # Backend source code
│   ├── database/               # Database configuration
│   │   └── init.js            # Database initialization
│   ├── routes/                 # API routes
│   │   ├── customers.js       # Customer CRUD operations
│   │   └── addresses.js       # Address CRUD operations
│   ├── app.js                 # Express server setup
│   └── package.json           # Backend dependencies
├── package.json               # Frontend dependencies
└── README.md                 # Project documentation
```

## 🔧 API Endpoints

### Customer Endpoints

```
GET    /api/customers              # Get all customers with search/filter
GET    /api/customers/:id          # Get customer by ID
POST   /api/customers              # Create new customer
PUT    /api/customers/:id          # Update customer
DELETE /api/customers/:id          # Delete customer
```

### Address Endpoints

```
GET    /api/addresses                    # Get all addresses
GET    /api/addresses/:id                # Get address by ID
GET    /api/addresses/customer/:id       # Get addresses by customer ID
POST   /api/addresses                    # Create new address
PUT    /api/addresses/:id                # Update address
DELETE /api/addresses/:id                # Delete address
```

### Query Parameters for Customer Search

- `search` - Search by name, email, or phone
- `city` - Filter by city
- `state` - Filter by state
- `pin_code` - Filter by PIN code
- `page` - Page number (default: 1)
- `limit` - Items per page (default: 10)
- `sort_by` - Sort field (first_name, last_name, email, phone, created_at)
- `order` - Sort order (ASC, DESC)

## 📊 Database Schema

### Customers Table

```sql
CREATE TABLE customers (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  first_name VARCHAR(100) NOT NULL,
  last_name VARCHAR(100) NOT NULL,
  email VARCHAR(255) UNIQUE,
  phone VARCHAR(20) NOT NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);
```

### Addresses Table

```sql
CREATE TABLE addresses (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  customer_id INTEGER NOT NULL,
  address_line1 VARCHAR(255) NOT NULL,
  address_line2 VARCHAR(255),
  city VARCHAR(100) NOT NULL,
  state VARCHAR(100) NOT NULL,
  pin_code VARCHAR(10) NOT NULL,
  country VARCHAR(100) DEFAULT 'India',
  is_primary BOOLEAN DEFAULT 0,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (customer_id) REFERENCES customers (id) ON DELETE CASCADE
);
```

## 🎯 Key Features Demonstration

### 1. Customer CRUD Operations

- **Create**: Form validation, duplicate email prevention
- **Read**: Detailed customer profiles with addresses
- **Update**: In-place editing with validation
- **Delete**: Confirmation dialogs and cascade deletion

### 2. Address Management

- **Multiple Addresses**: Each customer can have multiple addresses
- **Primary Address**: One address can be marked as primary
- **Address Validation**: PIN code format, required fields
- **Visual Indicators**: Shows address count and primary status

### 3. Search & Filter

- **Global Search**: Search across name, email, phone
- **Location Filter**: Filter by city, state, PIN code
- **Advanced Filters**: Collapsible advanced search options
- **Clear Filters**: Reset all applied filters

### 4. Pagination & Sorting

- **Flexible Pagination**: Customizable page sizes (5, 10, 20, 50)
- **Smart Navigation**: Previous/next with page numbers
- **Multiple Sort Options**: Sort by various fields
- **Persistent State**: Maintains filters across page changes

### 5. Responsive Design

- **Mobile First**: Optimized for mobile devices
- **Tablet Support**: Adapted layouts for tablets
- **Desktop Experience**: Full-featured desktop interface
- **Touch Friendly**: Large touch targets for mobile

## 🔒 Validation Rules

### Customer Validation

- **First Name**: Required, minimum 2 characters
- **Last Name**: Required, minimum 2 characters
- **Email**: Valid email format (optional)
- **Phone**: Required, exactly 10 digits

### Address Validation

- **Address Line 1**: Required, minimum 5 characters
- **City**: Required, minimum 2 characters
- **State**: Required, minimum 2 characters
- **PIN Code**: Required, exactly 6 digits
- **Country**: Required, minimum 2 characters

## 🚨 Error Handling

### Frontend Error Handling

- Form validation with real-time feedback
- API error messages displayed to users
- Loading states during API calls
- Graceful fallbacks for failed requests

### Backend Error Handling

- Comprehensive input validation
- Database constraint handling
- Structured error responses
- Request logging for debugging

## 🧪 Testing the Application

### Manual Testing Scenarios

1. **Customer Creation**

   - Try creating customers with valid/invalid data
   - Test duplicate email prevention
   - Verify form validation messages

2. **Address Management**

   - Add multiple addresses to a customer
   - Set different addresses as primary
   - Test address validation rules

3. **Search & Filter**

   - Search by different criteria
   - Apply multiple filters simultaneously
   - Test filter clearing functionality

4. **Pagination**

   - Navigate through multiple pages
   - Change page sizes
   - Test sorting options

5. **Responsive Design**
   - Test on different screen sizes
   - Verify mobile navigation
   - Check touch interactions

## 🔧 Development Scripts

```bash
# Start development servers (frontend + backend)
npm run dev

# Start only frontend
npm run client

# Start only backend
npm run server

# Build for production
npm run build

# Preview production build
npm run preview

# Lint code
npm run lint
```

## 🌟 Best Practices Implemented

### Code Organization

- Modular component structure
- Separation of concerns
- Reusable components
- Type safety with TypeScript

### Performance

- React Query for efficient data fetching
- Pagination to handle large datasets
- Optimized re-renders
- Lazy loading where appropriate

### User Experience

- Loading states and feedback
- Confirmation dialogs for destructive actions
- Intuitive navigation
- Responsive design

### Security

- Input validation on both client and server
- SQL injection prevention
- CORS configuration
- Security headers with Helmet

## 🚀 Deployment Considerations

### Frontend Deployment

- Build the React app: `npm run build`
- Deploy the `dist` folder to your hosting service
- Configure environment variables for API endpoints

### Backend Deployment

- Ensure Node.js is installed on the server
- Install production dependencies: `npm install --production`
- Configure environment variables
- Use process managers like PM2 for production

### Database

- SQLite database file will be created automatically
- Ensure proper file permissions for database operations
- Consider database backups for production

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature-name`
3. Commit your changes: `git commit -am 'Add feature'`
4. Push to the branch: `git push origin feature-name`
5. Submit a pull request

## 📝 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 📞 Support

For support or questions, please create an issue in the GitHub repository.

---

**Built with ❤️ using React.js, Node.js, Express.js, and SQLite**
