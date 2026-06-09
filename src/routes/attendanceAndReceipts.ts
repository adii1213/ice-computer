import { Router, Request, Response, NextFunction } from 'express';
import { validateRequest, sendSuccess, sendError } from '../middleware/errorHandler';
import {
  BulkAttendanceSchema,
  CreateReceiptSchema,
  UpdateReceiptSchema,
} from '../models/schemas';
import * as db from '../utils/db';
import { getCurrentDate } from '../utils/db';

const router = Router();

// ==================== ATTENDANCE ====================

// GET attendance records with filtering
router.get('/attendance', (req: Request, res: Response, next: NextFunction) => {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 10;
    const date = req.query.date as string;
    const studentId = req.query.studentId as string;

    const { offset } = db.getPaginationParams(page, limit);
    const records = db.getDatabase().prepare(`
      SELECT * FROM attendance 
      WHERE ${date ? 'date = ?' : '1=1'} 
      ${studentId ? 'AND studentId = ?' : ''}
      LIMIT ? OFFSET ?
    `).all(
      ...[date, studentId, limit, offset].filter(v => v !== undefined && v !== null)
    );

    const count = db.getDatabase().prepare(`
      SELECT COUNT(*) as count FROM attendance 
      WHERE ${date ? 'date = ?' : '1=1'} 
      ${studentId ? 'AND studentId = ?' : ''}
    `).get(
      ...[date, studentId].filter(v => v !== undefined && v !== null)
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
router.get('/attendance/by-date/:date', (req: Request, res: Response, next: NextFunction) => {
  try {
    const records = db.getDatabase().prepare(`
      SELECT a.*, s.name, s.rollNo FROM attendance a
      LEFT JOIN students s ON a.studentId = s.id
      WHERE a.date = ?
      ORDER BY s.rollNo
    `).all(req.params.date);

    sendSuccess(res, { date: req.params.date, records });
  } catch (error) {
    next(error);
  }
});

// GET attendance by student
router.get('/attendance/by-student/:studentId', (req: Request, res: Response, next: NextFunction) => {
  try {
    const student = db.findById('students', req.params.studentId);
    if (!student) return sendError(res, 'Student not found', 404);

    const records = db.getDatabase().prepare(`
      SELECT * FROM attendance WHERE studentId = ? ORDER BY date DESC
    `).all(req.params.studentId);

    const presentDays = records.filter((r: any) => r.status === 'Present').length;
    const totalDays = records.length;
    const attendance = totalDays > 0 ? (presentDays / totalDays) * 100 : 0;

    sendSuccess(res, { studentId: req.params.studentId, records, presentDays, totalDays, attendance });
  } catch (error) {
    next(error);
  }
});

// POST mark attendance (single)
router.post('/attendance', (req: Request, res: Response, next: NextFunction) => {
  try {
    const { date, studentId, status, remarks } = req.body;

    if (!date || !studentId || !status) {
      return sendError(res, 'date, studentId, and status are required', 400);
    }

    // Check if student exists
    const student = db.findById('students', studentId);
    if (!student) return sendError(res, 'Student not found', 404);

    // Check if attendance already exists
    const existing = db.getDatabase().prepare(
      'SELECT * FROM attendance WHERE date = ? AND studentId = ?'
    ).get(date, studentId);

    const attendanceRecord = {
      id: db.generateId('a'),
      date,
      studentId,
      status,
      remarks: remarks || '',
      createdAt: getCurrentDate(),
    };

    if (existing) {
      // Update existing
      db.update('attendance', existing.id, { status, remarks: remarks || '' });
      sendSuccess(res, { success: true, action: 'updated' });
    } else {
      // Create new
      db.insert('attendance', attendanceRecord);
      sendSuccess(res, { success: true, action: 'created' }, 201);
    }
  } catch (error) {
    next(error);
  }
});

// POST bulk attendance (entire batch for a date)
router.post('/attendance/bulk', validateRequest(BulkAttendanceSchema), (req: Request, res: Response, next: NextFunction) => {
  try {
    const records = req.body as any[];

    if (records.length === 0) {
      return sendError(res, 'At least one record is required', 400);
    }

    const date = records[0].date;
    db.transaction(() => {
      // Clear existing records for this date
      db.getDatabase().prepare('DELETE FROM attendance WHERE date = ?').run(date);

      // Insert new records
      records.forEach(record => {
        db.insert('attendance', {
          id: db.generateId('a'),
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

// GET attendance report
router.get('/attendance/report/:courseId', (req: Request, res: Response, next: NextFunction) => {
  try {
    const courseId = req.params.courseId;
    const fromDate = req.query.from as string;
    const toDate = req.query.to as string;

    let query = `
      SELECT s.id, s.name, s.rollNo, 
             COUNT(CASE WHEN a.status = 'Present' THEN 1 END) as presentDays,
             COUNT(CASE WHEN a.status = 'Absent' THEN 1 END) as absentDays,
             COUNT(CASE WHEN a.status = 'Leave' THEN 1 END) as leaveDays,
             COUNT(*) as totalDays
      FROM students s
      LEFT JOIN attendance a ON s.id = a.studentId
      WHERE s.courseId = ?
    `;

    const params: any[] = [courseId];

    if (fromDate) {
      query += ' AND a.date >= ?';
      params.push(fromDate);
    }

    if (toDate) {
      query += ' AND a.date <= ?';
      params.push(toDate);
    }

    query += ' GROUP BY s.id ORDER BY s.rollNo';

    const report = db.getDatabase().prepare(query).all(...params);

    sendSuccess(res, { courseId, fromDate, toDate, report });
  } catch (error) {
    next(error);
  }
});

// ==================== RECEIPTS ====================

// GET all receipts with pagination and filtering
router.get('/receipts', (req: Request, res: Response, next: NextFunction) => {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 10;
    const studentId = req.query.studentId as string;
    const fromDate = req.query.from as string;
    const toDate = req.query.to as string;

    const { offset } = db.getPaginationParams(page, limit);

    let query = 'SELECT * FROM receipts WHERE 1=1';
    const params: any[] = [];

    if (studentId) {
      query += ' AND studentId = ?';
      params.push(studentId);
    }

    if (fromDate) {
      query += ' AND paymentDate >= ?';
      params.push(fromDate);
    }

    if (toDate) {
      query += ' AND paymentDate <= ?';
      params.push(toDate);
    }

    query += ' ORDER BY paymentDate DESC LIMIT ? OFFSET ?';
    params.push(limit, offset);

    const receipts = db.getDatabase().prepare(query).all(...params);
    const countQuery = query.replace(/LIMIT.*/, '');
    const total = db.getDatabase().prepare(`SELECT COUNT(*) as count FROM (${countQuery})`).get(...params.slice(0, -2)) as { count: number };

    sendSuccess(res, {
      receipts,
      pagination: { page, limit, total: total.count, pages: Math.ceil(total.count / limit) },
    });
  } catch (error) {
    next(error);
  }
});

// GET single receipt
router.get('/receipts/:id', (req: Request, res: Response, next: NextFunction) => {
  try {
    const receipt = db.findById('receipts', req.params.id);
    if (!receipt) return sendError(res, 'Receipt not found', 404);
    sendSuccess(res, receipt);
  } catch (error) {
    next(error);
  }
});

// POST create receipt
router.post('/receipts', validateRequest(CreateReceiptSchema), (req: Request, res: Response, next: NextFunction) => {
  try {
    const student = db.findById('students', req.body.studentId);
    if (!student) return sendError(res, 'Student not found', 404);

    const receiptNumber = `REC-${new Date().getFullYear()}-${Math.floor(Math.random() * 90000 + 10000)}`;

    const newReceipt = {
      id: db.generateId('r'),
      receiptNumber,
      ...req.body,
      createdAt: getCurrentDate(),
    };

    const receipt = db.insert('receipts', newReceipt);
    sendSuccess(res, receipt, 201);
  } catch (error) {
    next(error);
  }
});

// PUT update receipt
router.put('/receipts/:id', validateRequest(UpdateReceiptSchema.partial()), (req: Request, res: Response, next: NextFunction) => {
  try {
    const receipt = db.findById('receipts', req.params.id);
    if (!receipt) return sendError(res, 'Receipt not found', 404);

    const updated = db.update('receipts', req.params.id, req.body);
    sendSuccess(res, updated);
  } catch (error) {
    next(error);
  }
});

// DELETE receipt
router.delete('/receipts/:id', (req: Request, res: Response, next: NextFunction) => {
  try {
    const receipt = db.findById('receipts', req.params.id);
    if (!receipt) return sendError(res, 'Receipt not found', 404);

    db.remove('receipts', req.params.id);
    sendSuccess(res, { success: true });
  } catch (error) {
    next(error);
  }
});

// GET financial report
router.get('/receipts/report/summary', (req: Request, res: Response, next: NextFunction) => {
  try {
    const fromDate = req.query.from as string;
    const toDate = req.query.to as string;

    let query = `
      SELECT 
        COUNT(*) as totalReceipts,
        SUM(amountPaid) as totalRevenue,
        AVG(amountPaid) as averagePayment,
        paymentMode,
        COUNT(paymentMode) as modeCount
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

    query += ' GROUP BY paymentMode';

    const summary = db.getDatabase().prepare(query).all(...params);
    const total = db.getDatabase().prepare(`
      SELECT SUM(amountPaid) as totalRevenue FROM receipts 
      WHERE ${fromDate ? 'paymentDate >= ?' : '1=1'}
      ${toDate ? 'AND paymentDate <= ?' : ''}
    `).get(...params) as { totalRevenue: number };

    sendSuccess(res, { fromDate, toDate, summary, total: total.totalRevenue || 0 });
  } catch (error) {
    next(error);
  }
});

export default router;
