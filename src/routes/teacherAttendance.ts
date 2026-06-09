import { Router, Request, Response, NextFunction } from 'express';
import { validateRequest, sendSuccess, sendError } from '../middleware/errorHandler';
import { BulkTeacherAttendanceSchema } from '../models/schemas';
import * as db from '../utils/db';
import { getCurrentDate } from '../utils/db';

const router = Router();

// GET teacher attendance records
router.get('/teacher-attendance', (req: Request, res: Response, next: NextFunction) => {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 10;
    const date = req.query.date as string;
    const teacherId = req.query.teacherId as string;

    const { offset } = db.getPaginationParams(page, limit);
    const records = db.getDatabase().prepare(`
      SELECT * FROM teacherAttendance 
      WHERE ${date ? 'date = ?' : '1=1'} 
      ${teacherId ? 'AND teacherId = ?' : ''}
      ORDER BY date DESC
      LIMIT ? OFFSET ?
    `).all(
      ...[date, teacherId, limit, offset].filter(v => v !== undefined && v !== null)
    );

    const count = db.getDatabase().prepare(`
      SELECT COUNT(*) as count FROM teacherAttendance 
      WHERE ${date ? 'date = ?' : '1=1'} 
      ${teacherId ? 'AND teacherId = ?' : ''}
    `).get(
      ...[date, teacherId].filter(v => v !== undefined && v !== null)
    ) as { count: number };

    sendSuccess(res, {
      attendance: records,
      pagination: { page, limit, total: count.count, pages: Math.ceil(count.count / limit) },
    });
  } catch (error) {
    next(error);
  }
});

// GET attendance by date
router.get('/teacher-attendance/by-date/:date', (req: Request, res: Response, next: NextFunction) => {
  try {
    const records = db.getDatabase().prepare(`
      SELECT ta.*, t.name FROM teacherAttendance ta
      LEFT JOIN teachers t ON ta.teacherId = t.id
      WHERE ta.date = ?
      ORDER BY t.name
    `).all(req.params.date);

    sendSuccess(res, { date: req.params.date, records });
  } catch (error) {
    next(error);
  }
});

// GET attendance by teacher
router.get('/teacher-attendance/by-teacher/:teacherId', (req: Request, res: Response, next: NextFunction) => {
  try {
    const teacher = db.findById('teachers', req.params.teacherId);
    if (!teacher) return sendError(res, 'Teacher not found', 404);

    const t = teacher as any;
    const records = db.getDatabase().prepare(`
      SELECT * FROM teacherAttendance 
      WHERE teacherId = ? 
      ORDER BY date DESC
    `).all(req.params.teacherId);

    const presentDays = records.filter((r: any) => r.status === 'Present').length;
    const totalDays = records.length;
    const attendance = totalDays > 0 ? (presentDays / totalDays) * 100 : 0;

    sendSuccess(res, {
      teacherId: req.params.teacherId,
      teacherName: t.name,
      records,
      presentDays,
      totalDays,
      attendance,
    });
  } catch (error) {
    next(error);
  }
});

// POST mark attendance (single)
router.post('/teacher-attendance', (req: Request, res: Response, next: NextFunction) => {
  try {
    const { date, teacherId, status, remarks } = req.body;

    if (!date || !teacherId || !status) {
      return sendError(res, 'date, teacherId, and status are required', 400);
    }

    // Check if teacher exists
    const teacher = db.findById('teachers', teacherId);
    if (!teacher) return sendError(res, 'Teacher not found', 404);

    // Check if attendance already exists
    const existing = db.getDatabase().prepare(
      'SELECT * FROM teacherAttendance WHERE date = ? AND teacherId = ?'
    ).get(date, teacherId);

    const attendanceRecord = {
      id: db.generateId('ta'),
      date,
      teacherId,
      status,
      remarks: remarks || '',
      createdAt: getCurrentDate(),
    };

    if (existing) {
      // Update existing
      db.update('teacherAttendance', existing.id, { status, remarks: remarks || '' });
      sendSuccess(res, { success: true, action: 'updated' });
    } else {
      // Create new
      db.insert('teacherAttendance', attendanceRecord);
      sendSuccess(res, { success: true, action: 'created' }, 201);
    }
  } catch (error) {
    next(error);
  }
});

// POST bulk attendance
router.post('/teacher-attendance/bulk', validateRequest(BulkTeacherAttendanceSchema), (req: Request, res: Response, next: NextFunction) => {
  try {
    const records = req.body as any[];

    if (records.length === 0) {
      return sendError(res, 'At least one record is required', 400);
    }

    const date = records[0].date;

    db.transaction(() => {
      // Clear existing records for this date
      db.getDatabase().prepare('DELETE FROM teacherAttendance WHERE date = ?').run(date);

      // Insert new records
      records.forEach(record => {
        db.insert('teacherAttendance', {
          id: db.generateId('ta'),
          ...record,
          createdAt: getCurrentDate(),
        });
      });
    });

    sendSuccess(res, { success: true, inserted: records.length, date }, 201);
  } catch (error) {
    next(error);
  }
});

// DELETE teacher attendance record
router.delete('/teacher-attendance/:id', (req: Request, res: Response, next: NextFunction) => {
  try {
    const record = db.findById('teacherAttendance', req.params.id);
    if (!record) return sendError(res, 'Attendance record not found', 404);

    db.remove('teacherAttendance', req.params.id);
    sendSuccess(res, { success: true });
  } catch (error) {
    next(error);
  }
});

// GET teacher attendance report
router.get('/teacher-attendance/report/summary', (req: Request, res: Response, next: NextFunction) => {
  try {
    const fromDate = req.query.from as string;
    const toDate = req.query.to as string;

    let query = `
      SELECT t.id, t.name, t.role,
             COUNT(CASE WHEN ta.status = 'Present' THEN 1 END) as presentDays,
             COUNT(CASE WHEN ta.status = 'Absent' THEN 1 END) as absentDays,
             COUNT(CASE WHEN ta.status = 'Leave' THEN 1 END) as leaveDays,
             COUNT(ta.id) as totalDays,
             ROUND(100.0 * COUNT(CASE WHEN ta.status = 'Present' THEN 1 END) / NULLIF(COUNT(ta.id), 0), 2) as attendancePercent
      FROM teachers t
      LEFT JOIN teacherAttendance ta ON t.id = ta.teacherId
      WHERE 1=1
    `;

    const params: any[] = [];

    if (fromDate) {
      query += ' AND ta.date >= ?';
      params.push(fromDate);
    }

    if (toDate) {
      query += ' AND ta.date <= ?';
      params.push(toDate);
    }

    query += ' GROUP BY t.id ORDER BY t.name';

    const report = db.getDatabase().prepare(query).all(...params);

    sendSuccess(res, { fromDate, toDate, report });
  } catch (error) {
    next(error);
  }
});

export default router;
