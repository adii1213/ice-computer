# 🚀 ICE Academy Backend - Quick Start Guide

## Start in 3 Steps

### 1️⃣ Install Dependencies
```bash
npm install
```

### 2️⃣ Configure Environment (Optional - for AI features)
```bash
cp .env.example .env.local
# Edit .env.local and add your Gemini API key if available
# (AI features will work without it, using fallback responses)
```

### 3️⃣ Start the Server
```bash
npm run dev
```

**Server ready at**: `http://localhost:3000`

---

## 🧪 Quick Tests

### Health Check
```bash
curl http://localhost:3000/api/health
```

### Create a Course
```bash
curl -X POST http://localhost:3000/api/courses \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Web Development Masterclass",
    "code": "WEB-101",
    "durationMonths": 6,
    "totalFees": 15000,
    "subjects": ["HTML", "CSS", "JavaScript", "React"]
  }'
```

### Get Dashboard Stats
```bash
curl http://localhost:3000/api/dashboard/stats
```

### List All Courses
```bash
curl "http://localhost:3000/api/courses?page=1&limit=10"
```

---

## 📚 Complete Documentation

- **Full API Reference**: See `API_DOCUMENTATION.md`
- **Backend Overview**: See `BACKEND_README.md`
- **Implementation Details**: See `IMPLEMENTATION_SUMMARY.md`

---

## 🎯 Main API Endpoints

### Core Management
- `GET /api/courses` - List courses
- `POST /api/courses` - Create course
- `GET /api/batches` - List batches
- `GET /api/students` - List students
- `GET /api/teachers` - List teachers
- `GET /api/pcs` - List lab PCs

### Operations
- `POST /api/attendance` - Mark attendance
- `POST /api/receipts` - Record payment
- `POST /api/salaries` - Record salary
- `POST /api/pcs/:id/allocate` - Allocate PC to student

### Analytics & Reports
- `GET /api/dashboard/stats` - Dashboard overview
- `GET /api/analytics/courses` - Course analytics
- `GET /api/analytics/revenue` - Revenue report
- `GET /api/attendance/report/:courseId` - Attendance report

### AI Features
- `POST /api/ai/certificate` - Generate certificate
- `POST /api/ai/counsel` - Career guidance

---

## 📊 What's Available

### Database
✅ SQLite auto-initialized at `ice_academy.db`  
✅ 10 tables with proper relationships  
✅ Indexes for performance  
✅ Foreign key constraints  

### API Features
✅ 80+ endpoints  
✅ CRUD for all entities  
✅ Advanced filtering & search  
✅ Pagination & sorting  
✅ Bulk operations  
✅ Analytics & reporting  
✅ AI integration (with fallback)  

### Code Quality
✅ TypeScript for type safety  
✅ Zod validation schemas  
✅ Comprehensive error handling  
✅ Request logging  
✅ Proper HTTP status codes  

---

## 🛠️ Development Commands

```bash
npm run dev       # Start development server
npm run build     # Build for production
npm run start     # Start production server
npm run lint      # Check TypeScript
npm run clean     # Clean build artifacts
```

---

## 🔧 Troubleshooting

### Server won't start?
1. Check if port 3000 is available
2. Delete `ice_academy.db` and try again
3. Check `npm install` completed successfully

### API returning errors?
1. Check request format matches endpoint requirements
2. See `API_DOCUMENTATION.md` for request body examples
3. Check error message for specific field issues

### Need to reset database?
```bash
# Stop the server (Ctrl+C)
rm ice_academy.db
npm run dev    # Database will be recreated
```

---

## 📞 Need Help?

Refer to:
- **API Docs**: `API_DOCUMENTATION.md` - All endpoints with examples
- **Backend Guide**: `BACKEND_README.md` - Features and architecture
- **Summary**: `IMPLEMENTATION_SUMMARY.md` - What was built and verified

---

## ✨ Features You Get

- 👥 **Student Management** - Enrollment, grades, attendance tracking
- 📚 **Course Management** - Courses, batches, scheduling
- 💰 **Financial Tracking** - Payments, receipts, revenue reports
- 👨‍🏫 **Staff Management** - Teachers, salaries, attendance
- 🖥️ **Lab Management** - PC inventory, allocation, maintenance
- 📊 **Analytics** - Dashboard, reports, trends, performance metrics
- 🤖 **AI Features** - Certificate generation, career counseling
- ✅ **Data Validation** - Comprehensive input validation
- 🔒 **Error Handling** - Proper error messages and status codes

---

## 🎯 You're All Set!

Your **production-ready ICE Academy ERP backend** is ready to use.

Start the server, test the endpoints, and integrate with your frontend!

```bash
npm run dev
```

Happy coding! 🚀
