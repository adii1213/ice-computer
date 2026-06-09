# ICE Academy Backend - Complete ERP System

A fully functional, production-ready backend for ICE Computer Academy built with Express.js, SQLite, TypeScript, and Gemini AI integration.

## 🎯 Features

### Core Functionality
- **Course Management** - Create, manage, and track courses with details, duration, and fees
- **Batch Management** - Organize courses into batches with time slots and instructor assignments
- **Student Management** - Complete student lifecycle from admission to completion
- **Attendance Tracking** - Daily attendance management for students and teachers
- **Payment Processing** - Receipt management and financial tracking
- **PC Lab Management** - Track lab systems, allocate to students, maintenance scheduling
- **Teacher Management** - Staff records, roles, qualifications, and salary tracking
- **Financial Reporting** - Revenue analytics, payment summaries, salary reports

### Advanced Features
- **Comprehensive Analytics** - Dashboard stats, course analytics, student performance metrics
- **Batch Operations** - Bulk student import/export, bulk attendance marking
- **Search & Filtering** - Advanced search across all entities with date range filtering
- **AI Integration** - Gemini AI powered certificate generation and career counseling
- **Data Validation** - Zod-based input validation with detailed error responses
- **Transactional Integrity** - ACID-compliant operations for data consistency
- **Pagination & Performance** - Optimized queries with proper indexing

## 📦 Tech Stack

- **Runtime**: Node.js with TypeScript
- **Framework**: Express.js 4.x
- **Database**: SQLite with WAL mode
- **Validation**: Zod
- **AI**: Google Gemini 3.5 Flash
- **Frontend**: Vite + React (included)

## 🚀 Quick Start

### Installation

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Configure environment**
   ```bash
   cp .env.example .env.local
   # Edit .env.local and add your Gemini API key
   ```

3. **Start server**
   ```bash
   npm run dev
   ```

   Server will start at: `http://localhost:3000`

## 📁 Project Structure

```
src/
├── db/
│   └── index.ts           # Database initialization and schema
├── models/
│   └── schemas.ts         # Zod validation schemas for all entities
├── routes/
│   ├── coursesAndBatches.ts    # Courses and batches CRUD
│   ├── students.ts             # Student management and grading
│   ├── attendanceAndReceipts.ts # Attendance and payment tracking
│   ├── teachersAndPCs.ts       # Teachers and PC lab management
│   ├── teacherAttendance.ts    # Teacher attendance tracking
│   └── analytics.ts            # Analytics and reporting
├── middleware/
│   └── errorHandler.ts    # Error handling and validation middleware
├── utils/
│   └── db.ts             # Database helper functions and utilities
└── config/
    └── (future configuration files)
```

## 🔌 API Endpoints

### Courses & Batches
```
GET    /api/courses              # List all courses
GET    /api/courses/:id          # Get course details
POST   /api/courses              # Create course
PUT    /api/courses/:id          # Update course
DELETE /api/courses/:id          # Delete course
GET    /api/courses/search/:query # Search courses

GET    /api/batches              # List batches
POST   /api/batches              # Create batch
PUT    /api/batches/:id          # Update batch
DELETE /api/batches/:id          # Delete batch
```

### Students
```
GET    /api/students             # List students (with filters)
GET    /api/students/:id         # Get student details
POST   /api/students             # Create student
PUT    /api/students/:id         # Update student
DELETE /api/students/:id         # Delete student
GET    /api/students/:id/grades  # Get student grades
PUT    /api/students/:id/grades  # Update grades
POST   /api/students/bulk/import # Bulk import students
GET    /api/students/search/:query # Search students
```

### Attendance
```
GET    /api/attendance                        # List attendance records
GET    /api/attendance/by-date/:date         # Get attendance by date
GET    /api/attendance/by-student/:studentId # Get student attendance
POST   /api/attendance                        # Mark attendance
POST   /api/attendance/bulk                  # Bulk mark attendance
GET    /api/attendance/report/:courseId      # Attendance report
```

### Receipts & Payments
```
GET    /api/receipts              # List receipts
GET    /api/receipts/:id          # Get receipt
POST   /api/receipts              # Create receipt
PUT    /api/receipts/:id          # Update receipt
DELETE /api/receipts/:id          # Delete receipt
GET    /api/receipts/report/summary # Financial summary
```

### Teachers & Staff
```
GET    /api/teachers              # List teachers
GET    /api/teachers/:id          # Get teacher details
POST   /api/teachers              # Create teacher
PUT    /api/teachers/:id          # Update teacher
DELETE /api/teachers/:id          # Delete teacher
GET    /api/teacher-attendance    # List teacher attendance
POST   /api/teacher-attendance    # Mark teacher attendance
POST   /api/teacher-attendance/bulk # Bulk mark teacher attendance
```

### Salaries
```
GET    /api/salaries              # List salaries
GET    /api/salaries/:id          # Get salary record
POST   /api/salaries              # Create salary record
PUT    /api/salaries/:id          # Update salary
DELETE /api/salaries/:id          # Delete salary
GET    /api/salaries/report/summary # Salary report
```

### Lab Management (PCs)
```
GET    /api/pcs                   # List all PCs
GET    /api/pcs/:id               # Get PC details
POST   /api/pcs                   # Add PC to lab
PUT    /api/pcs/:id               # Update PC info
DELETE /api/pcs/:id               # Remove PC
POST   /api/pcs/:id/allocate      # Allocate PC to student
POST   /api/pcs/:id/release       # Release PC from student
POST   /api/pcs/:id/toggle-maintenance # Toggle maintenance mode
```

### Analytics & Reporting
```
GET    /api/dashboard/stats           # Dashboard overview
GET    /api/analytics/courses         # Course performance
GET    /api/analytics/batches/:courseId # Batch analytics
GET    /api/analytics/students/:batchId # Student performance
GET    /api/analytics/revenue         # Revenue analytics
GET    /api/analytics/staff           # Staff analytics
GET    /api/analytics/enrollment-trends # Enrollment trends
GET    /api/analytics/attendance-trends # Attendance trends
GET    /api/analytics/system-health   # System health report
```

### AI Features
```
POST   /api/ai/certificate   # Generate student certificate
POST   /api/ai/counsel        # Career counseling
```

## 📊 Database Schema

### Tables
- **courses** - Course definitions with duration and fees
- **batches** - Course batches with schedule and instructor
- **students** - Student records with enrollment details and grades
- **attendance** - Daily student attendance tracking
- **receipts** - Payment records and financial tracking
- **pcs** - Lab computer inventory and allocation
- **teachers** - Staff records and qualifications
- **salaries** - Teacher salary and payment history
- **teacherAttendance** - Teacher attendance records
- **closedDates** - Holiday and closure dates

All tables include proper indexing for optimal query performance.

## 🔐 Request/Response Format

### Success Response
```json
{
  "success": true,
  "data": { /* response data */ }
}
```

### Error Response
```json
{
  "success": false,
  "error": "Error message",
  "errors": { /* field-level errors */ }
}
```

### HTTP Status Codes
- `200` - Successful GET, PUT
- `201` - Successful POST (resource created)
- `400` - Bad request / validation error
- `404` - Resource not found
- `409` - Conflict (duplicate)
- `500` - Server error

## 🎯 Key Features Implementation

### Data Validation
All endpoints validate request data using Zod schemas with automatic error reporting.

### Transaction Management
Complex operations (like PC allocation) use database transactions for ACID compliance.

### Advanced Filtering
Most list endpoints support:
- Pagination (`page`, `limit`)
- Date range filtering (`from`, `to`)
- Status filtering (`status`)
- Entity relationship filtering

### Search Functionality
Fast substring search across multiple fields:
```
GET /api/students/search/rajesh
```

### Bulk Operations
Import multiple students at once:
```
POST /api/students/bulk/import
```

### Analytics & Reporting
Pre-built reports with aggregations:
- Attendance percentages per student
- Revenue by payment mode
- Staff productivity metrics
- Enrollment trends

## 🛠️ Development

### Running in Development
```bash
npm run dev
```

### Building for Production
```bash
npm run build
npm run start
```

### TypeScript Checking
```bash
npm run lint
```

### Database Migrations
The database schema is auto-created on first run. To reset:
```bash
rm ice_academy.db
npm run dev
```

## 📝 Configuration

### Environment Variables
```env
PORT=3000
NODE_ENV=development
GEMINI_API_KEY=your_key_here
```

### Database
- **Location**: `ice_academy.db` (auto-created)
- **Type**: SQLite with WAL mode
- **Concurrency**: Optimized for multiple connections

## 🧪 Testing

### Manual Testing with cURL
```bash
# Get all courses
curl http://localhost:3000/api/courses

# Create a course
curl -X POST http://localhost:3000/api/courses \
  -H "Content-Type: application/json" \
  -d '{"name":"Web Dev","code":"WEB-101","durationMonths":6,"totalFees":15000}'

# Get dashboard stats
curl http://localhost:3000/api/dashboard/stats
```

## 📚 Additional Documentation

- See `API_DOCUMENTATION.md` for detailed endpoint documentation
- See `server.ts` for integration points and middleware setup

## 🚨 Troubleshooting

### Database Errors
- Delete `ice_academy.db` and restart to reset database
- Check file permissions in the project directory

### Gemini AI Issues
- Verify `GEMINI_API_KEY` is set correctly
- AI features gracefully fall back to mock responses if API is unavailable

### TypeScript Errors
```bash
npm run lint  # Check for compilation errors
```

## 📈 Performance Optimization

- SQLite with WAL mode for better concurrency
- Strategic indexes on frequently queried columns
- Pagination support to limit large result sets
- Efficient transaction handling for complex operations

## 🔄 Future Enhancements

- PostgreSQL support for large deployments
- Redis caching layer
- Advanced user authentication & authorization
- Email notifications
- SMS alerts
- Mobile app API
- Third-party integrations

## 📞 Support

For issues or questions, refer to the API documentation or check the error messages in server logs.

---

Built with ❤️ for ICE Computer Academy
