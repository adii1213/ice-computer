import { Router, Request, Response, NextFunction } from 'express';
import { validateRequest, sendSuccess, sendError } from '../middleware/errorHandler';
import {
  CreateStudentSchema,
  UpdateStudentSchema,
} from '../models/schemas';
import * as db from '../utils/db';
import { getCurrentDate } from '../utils/db';

const router = Router();

// Helper to generate roll number
function generateRollNumber(): string {
  const count = db.count('students') + 1;
  return `ICE-2026-${count.toString().padStart(3, '0')}`;
}

// GET all students with pagination and filtering
router.get('/students', (req: Request, res: Response, next: NextFunction) => {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 10;
    const status = req.query.status as string;
    const courseId = req.query.courseId as string;
    const batchId = req.query.batchId as string;

    const { offset } = db.getPaginationParams(page, limit);
    let query = 'SELECT * FROM students';
    const params: any[] = [];

    const conditions = [];
    if (status) {
      conditions.push('status = ?');
      params.push(status);
    }
    if (courseId) {
      conditions.push('courseId = ?');
      params.push(courseId);
    }
    if (batchId) {
      conditions.push('batchId = ?');
      params.push(batchId);
    }

    if (conditions.length > 0) {
      query += ' WHERE ' + conditions.join(' AND ');
    }

    const countQuery = query;
    query += ` LIMIT ? OFFSET ?`;
    params.push(limit, offset);

    const students = db.getDatabase().prepare(query).all(...params);
    const totalResult = db.getDatabase().prepare(`SELECT COUNT(*) as count FROM (${countQuery})`).get(...params.slice(0, -2)) as { count: number };

    sendSuccess(res, {
      students,
      pagination: {
        page,
        limit,
        total: totalResult.count,
        pages: Math.ceil(totalResult.count / limit),
      },
    });
  } catch (error) {
    next(error);
  }
});

// GET single student
router.get('/students/:id', (req: Request, res: Response, next: NextFunction) => {
  try {
    const student = db.findById('students', req.params.id);
    if (!student) return sendError(res, 'Student not found', 404);
    sendSuccess(res, student);
  } catch (error) {
    next(error);
  }
});

// POST create student
router.post('/students', validateRequest(CreateStudentSchema), (req: Request, res: Response, next: NextFunction) => {
  try {
    // Verify course and batch exist
    const course = db.findById('courses', req.body.courseId);
    if (!course) return sendError(res, 'Course not found', 404);

    const batch = db.findById('batches', req.body.batchId);
    if (!batch) return sendError(res, 'Batch not found', 404);

    const newStudent = {
      id: db.generateId('s'),
      rollNo: generateRollNumber(),
      ...req.body,
      theory: req.body.theory || 0,
      practical: req.body.practical || 0,
      viva: req.body.viva || 0,
      createdAt: getCurrentDate(),
      updatedAt: getCurrentDate(),
    };

    const student = db.transaction(() => {
      const result = db.insert('students', newStudent);

      // If PC is assigned, update PC status
      if (req.body.pcNumber) {
        const pc = db.findById('pcs', req.body.pcNumber);
        if (pc) {
          db.update('pcs', req.body.pcNumber, {
            status: 'In-Use',
            currentStudentId: newStudent.id,
            updatedAt: getCurrentDate(),
          });
        }
      }

      return result;
    });

    sendSuccess(res, student, 201);
  } catch (error) {
    next(error);
  }
});

// PUT update student
router.put('/students/:id', validateRequest(UpdateStudentSchema.partial()), (req: Request, res: Response, next: NextFunction) => {
  try {
    const student = db.findById('students', req.params.id);
    if (!student) return sendError(res, 'Student not found', 404);

    const updateData = {
      ...req.body,
      updatedAt: getCurrentDate(),
    };

    // Handle PC reassignment
    if (req.body.pcNumber !== undefined && req.body.pcNumber !== (student as any).pcNumber) {
      db.transaction(() => {
        // Release old PC
        if ((student as any).pcNumber) {
          const oldPc = db.findById('pcs', (student as any).pcNumber);
          if (oldPc) {
            db.update('pcs', (student as any).pcNumber, {
              status: 'Available',
              currentStudentId: null,
              updatedAt: getCurrentDate(),
            });
          }
        }

        // Assign new PC
        if (req.body.pcNumber) {
          const newPc = db.findById('pcs', req.body.pcNumber);
          if (newPc) {
            db.update('pcs', req.body.pcNumber, {
              status: 'In-Use',
              currentStudentId: req.params.id,
              updatedAt: getCurrentDate(),
            });
          }
        }
      });
    }

    const updated = db.update('students', req.params.id, updateData);
    sendSuccess(res, updated);
  } catch (error) {
    next(error);
  }
});

// DELETE student
router.delete('/students/:id', (req: Request, res: Response, next: NextFunction) => {
  try {
    const student = db.findById('students', req.params.id);
    if (!student) return sendError(res, 'Student not found', 404);

    db.transaction(() => {
      // Release PC if assigned
      if ((student as any).pcNumber) {
        const pc = db.findById('pcs', (student as any).pcNumber);
        if (pc) {
          db.update('pcs', (student as any).pcNumber, {
            status: 'Available',
            currentStudentId: null,
            updatedAt: getCurrentDate(),
          });
        }
      }

      // Delete attendance records
      db.getDatabase().prepare('DELETE FROM attendance WHERE studentId = ?').run(req.params.id);

      // Delete receipts
      db.getDatabase().prepare('DELETE FROM receipts WHERE studentId = ?').run(req.params.id);

      // Delete student
      db.remove('students', req.params.id);
    });

    sendSuccess(res, { success: true });
  } catch (error) {
    next(error);
  }
});

// Search students
router.get('/students/search/:query', (req: Request, res: Response, next: NextFunction) => {
  try {
    const results = db.search('students', ['name', 'rollNo', 'email', 'phone'], req.params.query);
    sendSuccess(res, { students: results });
  } catch (error) {
    next(error);
  }
});

// GET student grades
router.get('/students/:id/grades', (req: Request, res: Response, next: NextFunction) => {
  try {
    const student = db.findById('students', req.params.id);
    if (!student) return sendError(res, 'Student not found', 404);

    const s = student as any;
    const grades = {
      theory: s.theory || 0,
      practical: s.practical || 0,
      viva: s.viva || 0,
      average: ((s.theory || 0) + (s.practical || 0) + (s.viva || 0)) / 3,
      remarks: s.remarks || '',
    };

    sendSuccess(res, grades);
  } catch (error) {
    next(error);
  }
});

// UPDATE student grades
router.put('/students/:id/grades', (req: Request, res: Response, next: NextFunction) => {
  try {
    const student = db.findById('students', req.params.id);
    if (!student) return sendError(res, 'Student not found', 404);

    const { theory, practical, viva, remarks } = req.body;
    const updateData: Record<string, any> = { updatedAt: getCurrentDate() };

    if (theory !== undefined) updateData.theory = Math.min(100, Math.max(0, theory));
    if (practical !== undefined) updateData.practical = Math.min(100, Math.max(0, practical));
    if (viva !== undefined) updateData.viva = Math.min(100, Math.max(0, viva));
    if (remarks !== undefined) updateData.remarks = remarks;

    const updated = db.update('students', req.params.id, updateData);
    sendSuccess(res, updated);
  } catch (error) {
    next(error);
  }
});

// Bulk import students
router.post('/students/bulk/import', (req: Request, res: Response, next: NextFunction) => {
  try {
    const { students: studentRecords } = req.body;

    if (!Array.isArray(studentRecords)) {
      return sendError(res, 'Expected array of student records', 400);
    }

    const results = db.transaction(() => {
      return studentRecords.map((record: any) => {
        const newStudent = {
          id: db.generateId('s'),
          rollNo: generateRollNumber(),
          name: record.name,
          fatherName: record.fatherName || '',
          phone: record.phone || '',
          email: record.email || '',
          admissionDate: record.admissionDate || getCurrentDate(),
          courseId: record.courseId,
          batchId: record.batchId,
          status: record.status || 'Active',
          pcNumber: record.pcNumber || null,
          theory: 0,
          practical: 0,
          viva: 0,
          remarks: '',
          createdAt: getCurrentDate(),
          updatedAt: getCurrentDate(),
        };
        return db.insert('students', newStudent);
      });
    });

    sendSuccess(res, { imported: results.length, students: results }, 201);
  } catch (error) {
    next(error);
  }
});

export default router;
