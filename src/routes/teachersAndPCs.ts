import { Router, Request, Response, NextFunction } from 'express';
import { validateRequest, sendSuccess, sendError } from '../middleware/errorHandler';
import {
  CreateTeacherSchema,
  UpdateTeacherSchema,
  CreateSalarySchema,
  UpdateSalarySchema,
  CreatePCSchema,
  UpdatePCSchema,
} from '../models/schemas';
import * as db from '../utils/db';
import { getCurrentDate } from '../utils/db';

const router = Router();

// ==================== TEACHERS ====================

// GET all teachers
router.get('/teachers', (req: Request, res: Response, next: NextFunction) => {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 10;
    const status = req.query.status as string;

    const { offset } = db.getPaginationParams(page, limit);
    let teachers;
    let total;

    if (status) {
      teachers = db.getDatabase().prepare('SELECT * FROM teachers WHERE status = ? LIMIT ? OFFSET ?').all(status, limit, offset);
      total = db.countByCondition('teachers', { status });
    } else {
      teachers = db.findAll('teachers', limit, offset);
      total = db.count('teachers');
    }

    sendSuccess(res, {
      teachers,
      pagination: { page, limit, total, pages: Math.ceil(total / limit) },
    });
  } catch (error) {
    next(error);
  }
});

// GET single teacher
router.get('/teachers/:id', (req: Request, res: Response, next: NextFunction) => {
  try {
    const teacher = db.findById('teachers', req.params.id);
    if (!teacher) return sendError(res, 'Teacher not found', 404);
    sendSuccess(res, teacher);
  } catch (error) {
    next(error);
  }
});

// POST create teacher
router.post('/teachers', validateRequest(CreateTeacherSchema), (req: Request, res: Response, next: NextFunction) => {
  try {
    const newTeacher = {
      id: db.generateId('t'),
      ...req.body,
      createdAt: getCurrentDate(),
      updatedAt: getCurrentDate(),
    };

    const teacher = db.insert('teachers', newTeacher);
    sendSuccess(res, teacher, 201);
  } catch (error) {
    next(error);
  }
});

// PUT update teacher
router.put('/teachers/:id', validateRequest(UpdateTeacherSchema.partial()), (req: Request, res: Response, next: NextFunction) => {
  try {
    const teacher = db.findById('teachers', req.params.id);
    if (!teacher) return sendError(res, 'Teacher not found', 404);

    const updated = db.update('teachers', req.params.id, {
      ...req.body,
      updatedAt: getCurrentDate(),
    });

    sendSuccess(res, updated);
  } catch (error) {
    next(error);
  }
});

// DELETE teacher
router.delete('/teachers/:id', (req: Request, res: Response, next: NextFunction) => {
  try {
    const teacher = db.findById('teachers', req.params.id);
    if (!teacher) return sendError(res, 'Teacher not found', 404);

    db.transaction(() => {
      // Delete associated salaries
      db.getDatabase().prepare('DELETE FROM salaries WHERE teacherId = ?').run(req.params.id);

      // Delete teacher attendance
      db.getDatabase().prepare('DELETE FROM teacherAttendance WHERE teacherId = ?').run(req.params.id);

      // Delete teacher
      db.remove('teachers', req.params.id);
    });

    sendSuccess(res, { success: true });
  } catch (error) {
    next(error);
  }
});

// Search teachers
router.get('/teachers/search/:query', (req: Request, res: Response, next: NextFunction) => {
  try {
    const results = db.search('teachers', ['name', 'email', 'phone', 'qualification'], req.params.query);
    sendSuccess(res, { teachers: results });
  } catch (error) {
    next(error);
  }
});

// ==================== SALARIES ====================

// GET all salaries
router.get('/salaries', (req: Request, res: Response, next: NextFunction) => {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 10;
    const teacherId = req.query.teacherId as string;
    const status = req.query.status as string;

    const { offset } = db.getPaginationParams(page, limit);
    const records = db.getDatabase().prepare(`
      SELECT s.*, t.name as teacherName FROM salaries s
      LEFT JOIN teachers t ON s.teacherId = t.id
      WHERE ${teacherId ? 's.teacherId = ?' : '1=1'}
      ${status ? 'AND s.status = ?' : ''}
      ORDER BY s.month DESC
      LIMIT ? OFFSET ?
    `).all(
      ...[teacherId, status, limit, offset].filter(v => v !== undefined && v !== null)
    );

    const count = db.getDatabase().prepare(`
      SELECT COUNT(*) as count FROM salaries
      WHERE ${teacherId ? 'teacherId = ?' : '1=1'}
      ${status ? 'AND status = ?' : ''}
    `).get(
      ...[teacherId, status].filter(v => v !== undefined && v !== null)
    ) as { count: number };

    sendSuccess(res, {
      salaries: records,
      pagination: { page, limit, total: count.count, pages: Math.ceil(count.count / limit) },
    });
  } catch (error) {
    next(error);
  }
});

// GET single salary
router.get('/salaries/:id', (req: Request, res: Response, next: NextFunction) => {
  try {
    const salary = db.findById('salaries', req.params.id);
    if (!salary) return sendError(res, 'Salary record not found', 404);
    sendSuccess(res, salary);
  } catch (error) {
    next(error);
  }
});

// POST create salary
router.post('/salaries', validateRequest(CreateSalarySchema), (req: Request, res: Response, next: NextFunction) => {
  try {
    const teacher = db.findById('teachers', req.body.teacherId);
    if (!teacher) return sendError(res, 'Teacher not found', 404);

    const newSalary = {
      id: db.generateId('sal'),
      ...req.body,
      createdAt: getCurrentDate(),
      updatedAt: getCurrentDate(),
    };

    const salary = db.insert('salaries', newSalary);
    sendSuccess(res, salary, 201);
  } catch (error) {
    next(error);
  }
});

// PUT update salary
router.put('/salaries/:id', validateRequest(UpdateSalarySchema.partial()), (req: Request, res: Response, next: NextFunction) => {
  try {
    const salary = db.findById('salaries', req.params.id);
    if (!salary) return sendError(res, 'Salary record not found', 404);

    const updated = db.update('salaries', req.params.id, {
      ...req.body,
      updatedAt: getCurrentDate(),
    });

    sendSuccess(res, updated);
  } catch (error) {
    next(error);
  }
});

// DELETE salary
router.delete('/salaries/:id', (req: Request, res: Response, next: NextFunction) => {
  try {
    const salary = db.findById('salaries', req.params.id);
    if (!salary) return sendError(res, 'Salary record not found', 404);

    db.remove('salaries', req.params.id);
    sendSuccess(res, { success: true });
  } catch (error) {
    next(error);
  }
});

// GET salary report
router.get('/salaries/report/summary', (req: Request, res: Response, next: NextFunction) => {
  try {
    const fromDate = req.query.from as string;
    const toDate = req.query.to as string;

    let query = `
      SELECT 
        t.id, t.name,
        COUNT(*) as paymentCount,
        SUM(s.amount) as totalAmount,
        AVG(s.amount) as averageAmount
      FROM salaries s
      LEFT JOIN teachers t ON s.teacherId = t.id
      WHERE 1=1
    `;

    const params: any[] = [];

    if (fromDate) {
      query += ' AND s.paymentDate >= ?';
      params.push(fromDate);
    }

    if (toDate) {
      query += ' AND s.paymentDate <= ?';
      params.push(toDate);
    }

    query += ' GROUP BY t.id ORDER BY t.name';

    const report = db.getDatabase().prepare(query).all(...params);
    const totalAmount = db.getDatabase().prepare(`
      SELECT SUM(amount) as total FROM salaries 
      WHERE ${fromDate ? 'paymentDate >= ?' : '1=1'}
      ${toDate ? 'AND paymentDate <= ?' : ''}
    `).get(...params) as { total: number };

    sendSuccess(res, { fromDate, toDate, report, totalAmount: totalAmount.total || 0 });
  } catch (error) {
    next(error);
  }
});

// ==================== PCS (LAB SYSTEMS) ====================

// GET all PCs
router.get('/pcs', (req: Request, res: Response, next: NextFunction) => {
  try {
    const status = req.query.status as string;

    let pcs;
    if (status) {
      pcs = db.getDatabase().prepare('SELECT * FROM pcs WHERE status = ?').all(status);
    } else {
      pcs = db.findAll('pcs');
    }

    const summary = {
      total: db.count('pcs'),
      available: db.countByCondition('pcs', { status: 'Available' }),
      inUse: db.countByCondition('pcs', { status: 'In-Use' }),
      maintenance: db.countByCondition('pcs', { status: 'Maintenance' }),
    };

    sendSuccess(res, { pcs, summary });
  } catch (error) {
    next(error);
  }
});

// GET single PC
router.get('/pcs/:id', (req: Request, res: Response, next: NextFunction) => {
  try {
    const pc = db.findById('pcs', req.params.id);
    if (!pc) return sendError(res, 'PC not found', 404);
    sendSuccess(res, pc);
  } catch (error) {
    next(error);
  }
});

// POST create PC
router.post('/pcs', validateRequest(CreatePCSchema), (req: Request, res: Response, next: NextFunction) => {
  try {
    const newPC = {
      id: db.generateId('pc'),
      ...req.body,
      currentStudentId: null,
      createdAt: getCurrentDate(),
      updatedAt: getCurrentDate(),
    };

    const pc = db.insert('pcs', newPC);
    sendSuccess(res, pc, 201);
  } catch (error) {
    next(error);
  }
});

// PUT update PC
router.put('/pcs/:id', validateRequest(UpdatePCSchema.partial()), (req: Request, res: Response, next: NextFunction) => {
  try {
    const pc = db.findById('pcs', req.params.id);
    if (!pc) return sendError(res, 'PC not found', 404);

    const updated = db.update('pcs', req.params.id, {
      ...req.body,
      updatedAt: getCurrentDate(),
    });

    sendSuccess(res, updated);
  } catch (error) {
    next(error);
  }
});

// DELETE PC
router.delete('/pcs/:id', (req: Request, res: Response, next: NextFunction) => {
  try {
    const pc = db.findById('pcs', req.params.id);
    if (!pc) return sendError(res, 'PC not found', 404);

    const p = pc as any;
    if (p.currentStudentId) {
      return sendError(res, 'Cannot delete PC with assigned student. Release student first.', 400);
    }

    db.remove('pcs', req.params.id);
    sendSuccess(res, { success: true });
  } catch (error) {
    next(error);
  }
});

// Allocate PC to student
router.post('/pcs/:id/allocate', (req: Request, res: Response, next: NextFunction) => {
  try {
    const { studentId } = req.body;
    if (!studentId) return sendError(res, 'studentId is required', 400);

    const pc = db.findById('pcs', req.params.id);
    if (!pc) return sendError(res, 'PC not found', 404);

    const student = db.findById('students', studentId);
    if (!student) return sendError(res, 'Student not found', 404);

    const p = pc as any;
    const s = student as any;

    db.transaction(() => {
      // Release old PC if student has one
      if (s.pcNumber) {
        const oldPc = db.findById('pcs', s.pcNumber);
        if (oldPc) {
          db.update('pcs', s.pcNumber, {
            status: 'Available',
            currentStudentId: null,
            updatedAt: getCurrentDate(),
          });
        }
      }

      // Release PC from previous student
      if (p.currentStudentId) {
        const prevStudent = db.findById('students', p.currentStudentId);
        if (prevStudent) {
          db.update('students', p.currentStudentId, { pcNumber: '', updatedAt: getCurrentDate() });
        }
      }

      // Allocate PC to student
      db.update('pcs', req.params.id, {
        status: 'In-Use',
        currentStudentId: studentId,
        updatedAt: getCurrentDate(),
      });

      db.update('students', studentId, { pcNumber: req.params.id, updatedAt: getCurrentDate() });
    });

    sendSuccess(res, { success: true, pcId: req.params.id, studentId });
  } catch (error) {
    next(error);
  }
});

// Release PC from student
router.post('/pcs/:id/release', (req: Request, res: Response, next: NextFunction) => {
  try {
    const pc = db.findById('pcs', req.params.id);
    if (!pc) return sendError(res, 'PC not found', 404);

    const p = pc as any;

    db.transaction(() => {
      if (p.currentStudentId) {
        db.update('students', p.currentStudentId, { pcNumber: '', updatedAt: getCurrentDate() });
      }

      db.update('pcs', req.params.id, {
        status: 'Available',
        currentStudentId: null,
        updatedAt: getCurrentDate(),
      });
    });

    sendSuccess(res, { success: true });
  } catch (error) {
    next(error);
  }
});

// Toggle PC maintenance status
router.post('/pcs/:id/toggle-maintenance', (req: Request, res: Response, next: NextFunction) => {
  try {
    const pc = db.findById('pcs', req.params.id);
    if (!pc) return sendError(res, 'PC not found', 404);

    const p = pc as any;

    db.transaction(() => {
      if (p.status === 'Maintenance') {
        db.update('pcs', req.params.id, { status: 'Available', updatedAt: getCurrentDate() });
      } else {
        // Release student first
        if (p.currentStudentId) {
          db.update('students', p.currentStudentId, { pcNumber: '', updatedAt: getCurrentDate() });
        }

        db.update('pcs', req.params.id, {
          status: 'Maintenance',
          currentStudentId: null,
          updatedAt: getCurrentDate(),
        });
      }
    });

    const updated = db.findById('pcs', req.params.id);
    sendSuccess(res, updated);
  } catch (error) {
    next(error);
  }
});

export default router;
