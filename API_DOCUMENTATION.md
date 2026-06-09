# ICE Academy Backend API Documentation

## Base URL
```
http://localhost:3000/api
```

## Health Check
```
GET /health
```

---

## COURSES

### List Courses
```
GET /courses?page=1&limit=10
```

### Get Course by ID
```
GET /courses/:id
```

### Create Course
```
POST /courses
Content-Type: application/json

{
  "name": "Advanced Web Development",
  "code": "WEB-201",
  "durationMonths": 6,
  "totalFees": 15000,
  "subjects": ["HTML/CSS", "JavaScript", "React", "Node.js"]
}
```

### Update Course
```
PUT /courses/:id
Content-Type: application/json

{
  "name": "Advanced Web Development",
  "totalFees": 16000
}
```

### Delete Course
```
DELETE /courses/:id
```

### Search Courses
```
GET /courses/search/web
```

---

## BATCHES

### List Batches
```
GET /batches?page=1&limit=10&courseId=c-123
```

### Get Batch by ID
```
GET /batches/:id
```

### Create Batch
```
POST /batches
Content-Type: application/json

{
  "courseId": "c-123",
  "name": "Batch A - Morning",
  "timeSlot": "09:00 AM - 12:00 PM",
  "instructor": "John Doe",
  "maxSeats": 30
}
```

### Update Batch
```
PUT /batches/:id
```

### Delete Batch
```
DELETE /batches/:id
```

---

## STUDENTS

### List Students
```
GET /students?page=1&limit=10&status=Active&courseId=c-123&batchId=b-123
```

### Get Student by ID
```
GET /students/:id
```

### Create Student
```
POST /students
Content-Type: application/json

{
  "name": "Rajesh Kumar",
  "fatherName": "Ram Kumar",
  "phone": "9876543210",
  "email": "rajesh@example.com",
  "admissionDate": "2024-01-15",
  "courseId": "c-123",
  "batchId": "b-123",
  "status": "Active",
  "pcNumber": "pc-5"
}
```

### Update Student
```
PUT /students/:id
```

### Delete Student
```
DELETE /students/:id
```

### Get Student Grades
```
GET /students/:id/grades
```

### Update Student Grades
```
PUT /students/:id/grades
Content-Type: application/json

{
  "theory": 85,
  "practical": 90,
  "viva": 88,
  "remarks": "Excellent performance"
}
```

### Bulk Import Students
```
POST /students/bulk/import
Content-Type: application/json

{
  "students": [
    {
      "name": "Student 1",
      "fatherName": "Father 1",
      "phone": "9876543210",
      "courseId": "c-123",
      "batchId": "b-123"
    }
  ]
}
```

### Search Students
```
GET /students/search/rajesh
```

---

## ATTENDANCE

### List Attendance Records
```
GET /attendance?page=1&limit=10&date=2024-01-15&studentId=s-123
```

### Get Attendance by Date
```
GET /attendance/by-date/2024-01-15
```

### Get Attendance by Student
```
GET /attendance/by-student/:studentId
```

### Mark Attendance (Single)
```
POST /attendance
Content-Type: application/json

{
  "date": "2024-01-15",
  "studentId": "s-123",
  "status": "Present",
  "remarks": "On time"
}
```

### Mark Attendance (Bulk)
```
POST /attendance/bulk
Content-Type: application/json

[
  {
    "date": "2024-01-15",
    "studentId": "s-123",
    "status": "Present",
    "remarks": ""
  },
  {
    "date": "2024-01-15",
    "studentId": "s-124",
    "status": "Absent",
    "remarks": "Sick leave"
  }
]
```

### Get Attendance Report
```
GET /attendance/report/:courseId?from=2024-01-01&to=2024-01-31
```

---

## RECEIPTS (PAYMENTS)

### List Receipts
```
GET /receipts?page=1&limit=10&studentId=s-123&from=2024-01-01&to=2024-01-31
```

### Get Receipt by ID
```
GET /receipts/:id
```

### Create Receipt
```
POST /receipts
Content-Type: application/json

{
  "studentId": "s-123",
  "amountPaid": 5000,
  "paymentDate": "2024-01-15",
  "paymentMode": "Cash",
  "remarks": "Course fee - First installment"
}
```

### Update Receipt
```
PUT /receipts/:id
```

### Delete Receipt
```
DELETE /receipts/:id
```

### Get Financial Report
```
GET /receipts/report/summary?from=2024-01-01&to=2024-01-31
```

---

## TEACHERS

### List Teachers
```
GET /teachers?page=1&limit=10&status=Active
```

### Get Teacher by ID
```
GET /teachers/:id
```

### Create Teacher
```
POST /teachers
Content-Type: application/json

{
  "name": "Dr. Anita Singh",
  "role": "Senior Instructor",
  "phone": "9876543210",
  "email": "anita@example.com",
  "qualification": "B.Tech, M.Tech",
  "monthlySalary": 35000,
  "status": "Active"
}
```

### Update Teacher
```
PUT /teachers/:id
```

### Delete Teacher
```
DELETE /teachers/:id
```

### Search Teachers
```
GET /teachers/search/anita
```

---

## SALARIES

### List Salaries
```
GET /salaries?page=1&limit=10&teacherId=t-123&status=Pending
```

### Get Salary by ID
```
GET /salaries/:id
```

### Create Salary
```
POST /salaries
Content-Type: application/json

{
  "teacherId": "t-123",
  "amount": 35000,
  "month": "January 2024",
  "paymentDate": "2024-01-31",
  "paymentMode": "Bank Transfer",
  "status": "Paid",
  "remarks": "Monthly salary"
}
```

### Update Salary
```
PUT /salaries/:id
```

### Delete Salary
```
DELETE /salaries/:id
```

### Get Salary Report
```
GET /salaries/report/summary?from=2024-01-01&to=2024-01-31
```

---

## TEACHER ATTENDANCE

### List Teacher Attendance
```
GET /teacher-attendance?page=1&limit=10&date=2024-01-15&teacherId=t-123
```

### Get Attendance by Date
```
GET /teacher-attendance/by-date/2024-01-15
```

### Get Attendance by Teacher
```
GET /teacher-attendance/by-teacher/:teacherId
```

### Mark Attendance (Single)
```
POST /teacher-attendance
Content-Type: application/json

{
  "date": "2024-01-15",
  "teacherId": "t-123",
  "status": "Present",
  "remarks": ""
}
```

### Mark Attendance (Bulk)
```
POST /teacher-attendance/bulk
Content-Type: application/json

[
  {
    "date": "2024-01-15",
    "teacherId": "t-123",
    "status": "Present"
  }
]
```

### Get Attendance Report
```
GET /teacher-attendance/report/summary?from=2024-01-01&to=2024-01-31
```

---

## PCs (LAB SYSTEMS)

### List PCs
```
GET /pcs?status=Available
```

### Get PC by ID
```
GET /pcs/:id
```

### Create PC
```
POST /pcs
Content-Type: application/json

{
  "pcName": "Lab-01"
}
```

### Update PC
```
PUT /pcs/:id
Content-Type: application/json

{
  "pcName": "Lab-01-Updated"
}
```

### Delete PC
```
DELETE /pcs/:id
```

### Allocate PC to Student
```
POST /pcs/:id/allocate
Content-Type: application/json

{
  "studentId": "s-123"
}
```

### Release PC
```
POST /pcs/:id/release
```

### Toggle Maintenance Status
```
POST /pcs/:id/toggle-maintenance
```

---

## ANALYTICS & REPORTS

### Dashboard Stats
```
GET /dashboard/stats
```
Returns: Total students, courses, batches, revenue, lab PC status

### Course Analytics
```
GET /analytics/courses
```

### Batch Analytics
```
GET /analytics/batches/:courseId
```

### Student Performance
```
GET /analytics/students/:batchId
```

### Revenue Analytics
```
GET /analytics/revenue?from=2024-01-01&to=2024-01-31
```

### Staff Analytics
```
GET /analytics/staff
```

### Enrollment Trends
```
GET /analytics/enrollment-trends
```

### Attendance Trends
```
GET /analytics/attendance-trends
```

### System Health
```
GET /analytics/system-health
```

---

## AI FEATURES

### Generate Certificate
```
POST /ai/certificate
Content-Type: application/json

{
  "studentName": "Rajesh Kumar",
  "courseName": "Advanced Web Development",
  "subjects": ["HTML/CSS", "JavaScript", "React"],
  "grades": {
    "theory": 85,
    "practical": 90,
    "viva": 88
  },
  "attendancePercent": 95
}
```

### Career Counseling
```
POST /ai/counsel
Content-Type: application/json

{
  "query": "What jobs are available for web developers?",
  "studentContext": {
    "name": "Rajesh",
    "courseName": "Web Development",
    "grades": "85%"
  }
}
```

---

## Response Format

All responses follow this format:

### Success Response (2xx)
```json
{
  "success": true,
  "data": { /* response data */ }
}
```

### Error Response (4xx/5xx)
```json
{
  "success": false,
  "error": "Error message",
  "errors": { /* field-level errors if any */ }
}
```

---

## Status Codes

- **200 OK**: Successful GET, PUT
- **201 Created**: Successful POST
- **400 Bad Request**: Invalid input
- **404 Not Found**: Resource not found
- **409 Conflict**: Duplicate unique field
- **500 Internal Server Error**: Server error

---

## Filtering & Pagination

Supported query parameters for list endpoints:
- `page`: Page number (default: 1)
- `limit`: Items per page (default: 10)
- `from`: Start date (YYYY-MM-DD)
- `to`: End date (YYYY-MM-DD)
- `status`: Filter by status
- Additional entity-specific filters as documented above

---

## Error Handling

Common error scenarios:

### Validation Error
```json
{
  "success": false,
  "error": "Validation error",
  "errors": {
    "name": ["Course name is required"]
  }
}
```

### Not Found
```json
{
  "success": false,
  "error": "Course not found"
}
```

### Duplicate Entry
```json
{
  "success": false,
  "error": "Resource already exists with this unique field"
}
```
