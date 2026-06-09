import { Router, Request, Response, NextFunction } from 'express';
import { sendSuccess, sendError } from '../middleware/errorHandler';
import * as db from '../utils/db';

const router = Router();

// GET comprehensive dashboard stats
router.get('/dashboard/stats', (req: Request, res: Response, next: NextFunction) => {
  try {
    const totalStudents = db.count('students');
    const activeStudents = db.countByCondition('students', { status: 'Active' });
    const totalCourses = db.count('courses');
    const totalBatches = db.count('batches');
    const totalTeachers = db.count('teachers');
    const totalRevenue = db.getDatabase().prepare('SELECT SUM(amountPaid) as total FROM receipts').get() as { total: number };
    const activeLabPCs = db.countByCondition('pcs', { status: 'In-Use' });
    const maintenancePCs = db.countByCondition('pcs', { status: 'Maintenance' });
    const totalPCs = db.count('pcs');

    sendSuccess(res, {
      students: {
        total: totalStudents,
        active: activeStudents,
        inactive: totalStudents - activeStudents,
      },
      courses: {
        total: totalCourses,
      },
      batches: {
        total: totalBatches,
      },
      teachers: {
        total: totalTeachers,
      },
      finances: {
        totalRevenue: totalRevenue.total || 0,
      },
      lab: {
        totalPCs,
        inUse: activeLabPCs,
        maintenance: maintenancePCs,
        available: totalPCs - activeLabPCs - maintenancePCs,
      },
    });
  } catch (error) {
    next(error);
  }
});

// GET course performance analytics
router.get('/analytics/courses', (req: Request, res: Response, next: NextFunction) => {
  try {
    const courses = db.getDatabase().prepare(`
      SELECT 
        c.id, c.name, c.code,
        COUNT(DISTINCT b.id) as batchCount,
        COUNT(DISTINCT s.id) as studentCount,
        AVG((s.theory + s.practical + s.viva) / 3) as averageGrade,
        COUNT(DISTINCT r.id) as receiptCount,
        SUM(r.amountPaid) as totalRevenue
      FROM courses c
      LEFT JOIN batches b ON c.id = b.courseId
      LEFT JOIN students s ON c.id = s.courseId
      LEFT JOIN receipts r ON s.id = r.studentId
      GROUP BY c.id
      ORDER BY c.name
    `).all();

    sendSuccess(res, { courses });
  } catch (error) {
    next(error);
  }
});

// GET batch analytics
router.get('/analytics/batches/:courseId', (req: Request, res: Response, next: NextFunction) => {
  try {
    const batches = db.getDatabase().prepare(`
      SELECT 
        b.id, b.name, b.timeSlot, b.instructor, b.maxSeats,
        COUNT(s.id) as enrolledStudents,
        COUNT(CASE WHEN s.status = 'Active' THEN 1 END) as activeStudents,
        AVG((s.theory + s.practical + s.viva) / 3) as averageGrade,
        COUNT(DISTINCT a.id) as attendanceRecords
      FROM batches b
      LEFT JOIN students s ON b.id = s.batchId
      LEFT JOIN attendance a ON s.id = a.studentId
      WHERE b.courseId = ?
      GROUP BY b.id
      ORDER BY b.name
    `).all(req.params.courseId);

    sendSuccess(res, { courseId: req.params.courseId, batches });
  } catch (error) {
    next(error);
  }
});

// GET student performance analytics
router.get('/analytics/students/:batchId', (req: Request, res: Response, next: NextFunction) => {
  try {
    const students = db.getDatabase().prepare(`
      SELECT 
        s.id, s.name, s.rollNo,
        s.theory, s.practical, s.viva,
        (s.theory + s.practical + s.viva) / 3 as averageGrade,
        CASE 
          WHEN ((s.theory + s.practical + s.viva) / 3) >= 80 THEN 'Excellent'
          WHEN ((s.theory + s.practical + s.viva) / 3) >= 70 THEN 'Good'
          WHEN ((s.theory + s.practical + s.viva) / 3) >= 60 THEN 'Average'
          ELSE 'Below Average'
        END as gradeLevel,
        COUNT(CASE WHEN a.status = 'Present' THEN 1 END) as presentDays,
        COUNT(CASE WHEN a.status = 'Absent' THEN 1 END) as absentDays,
        COUNT(a.id) as totalAttendanceDays,
        ROUND(100.0 * COUNT(CASE WHEN a.status = 'Present' THEN 1 END) / NULLIF(COUNT(a.id), 0), 2) as attendancePercent
      FROM students s
      LEFT JOIN attendance a ON s.id = a.studentId
      WHERE s.batchId = ?
      GROUP BY s.id
      ORDER BY s.rollNo
    `).all(req.params.batchId);

    sendSuccess(res, { batchId: req.params.batchId, students });
  } catch (error) {
    next(error);
  }
});

// GET revenue analytics
router.get('/analytics/revenue', (req: Request, res: Response, next: NextFunction) => {
  try {
    const fromDate = req.query.from as string;
    const toDate = req.query.to as string;

    let query = `
      SELECT 
        strftime('%Y-%m', paymentDate) as month,
        COUNT(*) as receiptCount,
        SUM(amountPaid) as totalAmount,
        AVG(amountPaid) as averageAmount,
        paymentMode
      FROM receipts
      WHERE 1=1
    `;

    const params: any[] = [];

    if (fromDate) {
      query += ' AND paymentDate >= ?';
      params.push(fromDate);
    }

    if (toDate) {
      query += ' AND paymentDate <= ?';
      params.push(toDate);
    }

    query += ' GROUP BY month, paymentMode ORDER BY month DESC';

    const data = db.getDatabase().prepare(query).all(...params);

    sendSuccess(res, { fromDate, toDate, data });
  } catch (error) {
    next(error);
  }
});

// GET staff analytics
router.get('/analytics/staff', (req: Request, res: Response, next: NextFunction) => {
  try {
    const staff = db.getDatabase().prepare(`
      SELECT 
        t.id, t.name, t.role, t.monthlySalary, t.status,
        COUNT(DISTINCT s.id) as salaryPaymentCount,
        SUM(s.amount) as totalPaid,
        AVG(s.amount) as averagePayment,
        COUNT(CASE WHEN ta.status = 'Present' THEN 1 END) as presentDays,
        COUNT(ta.id) as totalAttendanceDays
      FROM teachers t
      LEFT JOIN salaries s ON t.id = s.teacherId
      LEFT JOIN teacherAttendance ta ON t.id = ta.teacherId
      GROUP BY t.id
      ORDER BY t.name
    `).all();

    sendSuccess(res, { staff });
  } catch (error) {
    next(error);
  }
});

// GET enrollment trends
router.get('/analytics/enrollment-trends', (req: Request, res: Response, next: NextFunction) => {
  try {
    const trends = db.getDatabase().prepare(`
      SELECT 
        DATE(createdAt) as enrollmentDate,
        COUNT(*) as newEnrollments,
        courseId
      FROM students
      GROUP BY enrollmentDate, courseId
      ORDER BY enrollmentDate DESC
      LIMIT 30
    `).all();

    sendSuccess(res, { trends });
  } catch (error) {
    next(error);
  }
});

// GET attendance trends
router.get('/analytics/attendance-trends', (req: Request, res: Response, next: NextFunction) => {
  try {
    const trends = db.getDatabase().prepare(`
      SELECT 
        date,
        COUNT(CASE WHEN status = 'Present' THEN 1 END) as presentCount,
        COUNT(CASE WHEN status = 'Absent' THEN 1 END) as absentCount,
        COUNT(CASE WHEN status = 'Leave' THEN 1 END) as leaveCount,
        COUNT(*) as totalRecords
      FROM attendance
      GROUP BY date
      ORDER BY date DESC
      LIMIT 30
    `).all();

    sendSuccess(res, { trends });
  } catch (error) {
    next(error);
  }
});

// GET system health report
router.get('/analytics/system-health', (req: Request, res: Response, next: NextFunction) => {
  try {
    const health = {
      database: {
        tables: [
          { name: 'courses', count: db.count('courses') },
          { name: 'batches', count: db.count('batches') },
          { name: 'students', count: db.count('students') },
          { name: 'teachers', count: db.count('teachers') },
          { name: 'receipts', count: db.count('receipts') },
          { name: 'attendance', count: db.count('attendance') },
          { name: 'pcs', count: db.count('pcs') },
          { name: 'salaries', count: db.count('salaries') },
        ],
      },
      alerts: [] as string[],
    };

    // Check for potential issues
    const studentsWithoutBatch = db.getDatabase().prepare(
      'SELECT COUNT(*) as count FROM students WHERE batchId IS NULL OR batchId = ""'
    ).get() as { count: number };

    if (studentsWithoutBatch.count > 0) {
      health.alerts.push(`${studentsWithoutBatch.count} students without batch assignment`);
    }

    const pendingSalaries = db.countByCondition('salaries', { status: 'Pending' });
    if (pendingSalaries > 0) {
      health.alerts.push(`${pendingSalaries} pending salary payments`);
    }

    const maintenancePCs = db.countByCondition('pcs', { status: 'Maintenance' });
    if (maintenancePCs > 0) {
      health.alerts.push(`${maintenancePCs} PCs in maintenance mode`);
    }

    sendSuccess(res, health);
  } catch (error) {
    next(error);
  }
});

export default router;
