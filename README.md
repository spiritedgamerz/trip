# B2B Transaction Management System

A modern web application for managing B2B (business-to-business) transactions with a comprehensive admin panel.

## Features

- 🔐 **Admin Authentication** - Secure login system with JWT tokens
- 📊 **Dashboard** - Overview with statistics and recent transactions
- 📝 **Transaction Management** - Full CRUD operations for B2B transactions
- 🔍 **Filtering & Search** - Filter transactions by status
- 📱 **Responsive Design** - Works on desktop and mobile devices
- 💾 **SQLite Database** - Lightweight, file-based database

## Tech Stack

- **Frontend**: Next.js 14, React, TypeScript, Tailwind CSS
- **Backend**: Next.js API Routes
- **Database**: SQLite3
- **Authentication**: JWT (JSON Web Tokens)
- **Password Hashing**: bcryptjs

## Getting Started

### Prerequisites

- Node.js 18+ installed
- npm or yarn package manager

### Installation

1. Install dependencies:
```bash
npm install
```

2. Run the development server:
```bash
npm run dev
```

3. Open [http://localhost:3000](http://localhost:3000) in your browser

### Default Admin Credentials

- **Username**: `admin`
- **Password**: `admin123`

⚠️ **Important**: Change the default password after first login in a production environment!

## Project Structure

```
├── components/          # React components
│   └── Layout.tsx      # Main layout with navigation
├── lib/                # Utility libraries
│   ├── auth.ts         # Authentication utilities
│   ├── db.ts           # Database setup and queries
│   └── types.ts        # TypeScript type definitions
├── pages/              # Next.js pages and API routes
│   ├── admin/          # Admin panel pages
│   │   ├── login.tsx   # Login page
│   │   ├── dashboard.tsx
│   │   └── transactions/
│   └── api/            # API endpoints
│       ├── auth/       # Authentication endpoints
│       ├── transactions/ # Transaction CRUD endpoints
│       └── stats.ts    # Dashboard statistics
├── styles/             # Global styles
└── data/               # Database files (created automatically)
```

## API Endpoints

### Authentication
- `POST /api/auth/login` - Login
- `POST /api/auth/logout` - Logout
- `GET /api/auth/me` - Get current user

### Transactions
- `GET /api/transactions` - List transactions (with pagination and filtering)
- `POST /api/transactions` - Create new transaction
- `GET /api/transactions/[id]` - Get transaction by ID
- `PUT /api/transactions/[id]` - Update transaction
- `DELETE /api/transactions/[id]` - Delete transaction

### Statistics
- `GET /api/stats` - Get dashboard statistics

## Transaction Fields

- **transaction_id** (required) - Unique transaction identifier
- **buyer_company** (required) - Name of the buying company
- **seller_company** (required) - Name of the selling company
- **product_name** (required) - Name of the product/service
- **quantity** (required) - Quantity of items
- **unit_price** (required) - Price per unit
- **total_amount** (auto-calculated) - Total transaction amount
- **currency** - Currency code (default: USD)
- **transaction_date** (required) - Date of the transaction
- **status** - Transaction status (pending, completed, cancelled, refunded)
- **payment_method** - Method of payment
- **notes** - Additional notes

## Database

The application uses SQLite3 database stored in `data/transactions.db`. The database is automatically initialized on first run with:
- Transactions table
- Admins table (with default admin user)

## Production Deployment

Before deploying to production:

1. Set a secure `JWT_SECRET` environment variable
2. Change the default admin password
3. Consider migrating to PostgreSQL for better scalability
4. Set up proper HTTPS
5. Configure environment variables in `.env.local`

## License

MIT

