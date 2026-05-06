# ExpressJS CRUD API with TypeScript, MySQL 8, and TypeORM

A robust RESTful API built with ExpressJS, TypeScript, MySQL 8, and TypeORM providing complete CRUD operations for user resource management.

## 🚀 Features

- **Complete CRUD Operations**: Create, Read, Update, Delete users
- **Data Validation**: Input validation using class-validator
- **Database Integration**: MySQL 8 with TypeORM for data persistence
- **Type Safety**: Full TypeScript implementation
- **Error Handling**: Comprehensive error handling and validation
- **Pagination**: Built-in pagination for list endpoints
- **Filtering**: Search and status filtering capabilities
- **Security**: Helmet and CORS middleware
- **Logging**: Morgan HTTP request logger
- **Testing**: Jest test framework setup
- **Migration Support**: Database migration management

## 🛠️ Technology Stack

- **Runtime**: Node.js
- **Framework**: Express.js
- **Language**: TypeScript
- **Database**: MySQL 8
- **ORM**: TypeORM
- **Validation**: class-validator
- **Testing**: Jest
- **Linting**: ESLint
- **Formatting**: Prettier

## 📁 Project Structure

```
src/
├── config/             # Configuration files
│   ├── env.ts          # Environment variables
│   └── message.ts      # Response messages
├── constants/          # Application constants
│   └── user.ts         # User-related constants
├── entities/           # TypeORM entities
│   ├── User.ts         # User entity
│   └── index.ts        # Entity exports
├── middlewares/        # Express middlewares
│   ├── errorHandler.ts # Error handling middleware
│   ├── validator.ts    # Validation middleware
│   └── index.ts        # Middleware exports
├── migrations/         # Database migrations
│   └── 1755075504441-CreateUserTable.ts
├── modules/            # Feature modules
│   └── user/           # User module
│       ├── dto/        # Data Transfer Objects
│       │   └── uset.dto.ts
│       ├── user.controller.ts  # User controller
│       ├── user.interface.ts   # User interfaces
│       ├── user.repository.ts  # User repository
│       └── user.service.ts     # User service
├── routes/             # API routes
│   ├── userRoutes.ts   # User routes
│   └── index.ts        # Main router
├── utils/              # Utility functions
│   ├── asyncHandler.ts # Async error handler
│   ├── errors.ts       # Custom error classes
│   ├── response.ts     # Response formatters
│   ├── routeConfig.ts  # Route configuration helper
│   └── validation.ts   # Validation utilities
├── app.ts              # Express app configuration
├── data-source.ts      # TypeORM data source
└── server.ts           # Server entry point
```

## 🔧 Prerequisites

- Node.js (v18 or higher)
- MySQL 8.0
- npm or yarn

## 📦 Installation

1. **Clone the repository**

   ```bash
   git clone <repository-url>
   cd problem-2
   ```

2. **Install dependencies**

   ```bash
   npm install
   ```

3. **Environment Setup**

   ```bash
   cp env.example .env
   ```

4. **Configure environment variables**
   Edit `.env` file with your database credentials:

   ```env
   DB_HOST=localhost
   DB_PORT=3306
   DB_USERNAME=root
   DB_PASSWORD=your_password
   DB_NAME=crud_api_db
   PORT=3000
   NODE_ENV=development
   ```

5. **Database Setup**

   ```bash
   # Create database
   mysql -u root -p -e "CREATE DATABASE crud_api_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;"

   # Run migrations
   npm run migration:run
   ```

6. **Build the project**
   ```bash
   npm run build
   ```

## 🚀 Running the Application

### Development Mode

```bash
npm run dev
```

### Production Mode

```bash
npm run build
npm run start:prod
```

The server will start on `http://localhost:3000`

## 📚 API Documentation

### Base URL

```
http://localhost:3000/api/v1
```

### Health Check

```http
GET /api/v1/health
```

### User Endpoints

#### 1. Create User

```http
POST /api/v1/users
Content-Type: application/json

{
  "firstName": "John",
  "lastName": "Doe",
  "email": "john@example.com",
  "phone": "1234567890",
  "address": "123 Main St"
}
```

#### 2. Get All Users (with filtering and pagination)

```http
GET /api/v1/users?page=1&limit=10&search=john&status=1
```

**Query Parameters:**

- `page` (number): Page number (default: 1)
- `limit` (number): Items per page (default: 10)
- `search` (string): Search by first name
- `status` (number): Filter by status (0 or 1)

#### 3. Get User by ID

```http
GET /api/v1/users/:id
```

#### 4. Update User

```http
PUT /api/v1/users/:id
Content-Type: application/json

{
  "firstName": "Jane",
  "lastName": "Smith",
  "phone": "9876543210"
}
```

#### 5. Delete User

```http
DELETE /api/v1/users/:id
```

### Response Format

**Success Response:**

```json
{
  "success": true,
  "message": "Operation successful",
  "data": { ... },
  "pagination": {
    "page": 1,
    "limit": 10,
    "total": 50,
    "totalPages": 5
  }
}
```

**Error Response:**

```json
{
  "success": false,
  "message": "Error message",
  "errors": ["Detailed error messages"]
}
```

## 🧪 Testing

```bash
# Run tests
npm test

# Run tests with coverage
npm test -- --coverage

# Run linting
npm run lint

# Fix linting issues
npm run lint:fix
```

## 🗄️ Database Management

### Generate Migration

```bash
npm run migration:generate -- src/migrations/YourMigrationName
```

### Run Migrations

```bash
npm run migration:run
```

### Revert Migration

```bash
npm run migration:revert
```

## 🔒 Security Features

- **Helmet**: Security headers
- **CORS**: Cross-origin resource sharing
- **Input Validation**: Request data validation
- **Error Handling**: Secure error responses
- **SQL Injection Protection**: TypeORM query builder

## 📈 Performance Features

- **Database Indexing**: Optimized queries with indexes
- **Pagination**: Efficient data retrieval
- **Connection Pooling**: MySQL connection optimization
- **Request Logging**: Performance monitoring

## 🐛 Troubleshooting

### Common Issues

1. **Database Connection Error**
   - Verify MySQL is running
   - Check database credentials in `.env`
   - Ensure database exists

2. **Migration Errors**
   - Check database permissions
   - Verify migration files syntax
   - Ensure database schema compatibility

3. **TypeScript Compilation Errors**
   - Run `npm run build` to check for errors
   - Verify TypeScript configuration
   - Check import/export statements

### Environment Issues

- **Node.js Version**: Ensure Node.js v16+ is installed
- **MySQL Version**: Verify MySQL 8.0+ is running
- **Port Conflicts**: Check if port 3000 is available

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Push to the branch
5. Create a Pull Request

## 📄 License

This project is licensed under the MIT License.

## 📧 Support

For support and questions, please open an issue in the repository.

---

## Algorithm Used

**Repository Pattern with Active Record**: The implementation uses TypeORM's Repository pattern combined with Active Record principles for data access and manipulation. This provides:

- **Separation of Concerns**: Controllers handle HTTP logic, repositories manage data access
- **Type Safety**: TypeScript interfaces ensure compile-time type checking
- **Query Optimization**: TypeORM's query builder with proper indexing strategies
- **Validation Pipeline**: Class-validator decorators for input validation
- **Error Handling Chain**: Middleware-based error propagation and handling

The architecture follows enterprise-level patterns ensuring scalability, maintainability, and testability while providing optimal database performance through proper indexing and query optimization strategies.
