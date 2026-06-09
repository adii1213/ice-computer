import { Router, Request, Response, NextFunction } from 'express';
import { validateRequest, sendSuccess, sendError } from '../middleware/errorHandler';
import {
  CreateCourseSchema,
  UpdateCourseSchema,
  CreateBatchSchema,
  UpdateBatchSchema,
} from '../models/schemas';
import * as db from '../utils/db';
import { getCurrentDate } from '../utils/db';

const router = Router();

// ==================== COURSES ====================

// GET all courses with pagination
router.get('/courses', (req: Request, res: Response, next: NextFunction) => {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 10;
    const { offset } = db.getPaginationParams(page, limit);

    const courses = db.findAll('courses', limit, offset);
    const total = db.count('courses');

    sendSuccess(res, {
      courses,
      pagination: { page, limit, total, pages: Math.ceil(total / limit) },
    });
  } catch (error) {
    next(error);
  }
});

// GET single course
router.get('/courses/:id', (req: Request, res: Response, next: NextFunction) => {
  try {
    const course = db.findById('courses', req.params.id);
    if (!course) return sendError(res, 'Course not found', 404);
    sendSuccess(res, course);
  } catch (error) {
    next(error);
  }
});

// POST create course
router.post('/courses', validateRequest(CreateCourseSchema), (req: Request, res: Response, next: NextFunction) => {
  try {
    const newCourse = {
      id: db.generateId('c'),
      ...req.body,
      subjects: Array.isArray(req.body.subjects) ? JSON.stringify(req.body.subjects) : '[]',
      createdAt: getCurrentDate(),
      updatedAt: getCurrentDate(),
    };

    const course = db.insert('courses', newCourse);
    sendSuccess(res, course, 201);
  } catch (error) {
    next(error);
  }
});

// PUT update course
router.put('/courses/:id', validateRequest(UpdateCourseSchema.partial()), (req: Request, res: Response, next: NextFunction) => {
  try {
    const course = db.findById('courses', req.params.id);
    if (!course) return sendError(res, 'Course not found', 404);

    const updateData = {
      ...req.body,
      updatedAt: getCurrentDate(),
    };
    if (req.body.subjects) {
      updateData.subjects = JSON.stringify(req.body.subjects);
    }

    const updated = db.update('courses', req.params.id, updateData);
    sendSuccess(res, updated);
  } catch (error) {
    next(error);
  }
});

// DELETE course
router.delete('/courses/:id', (req: Request, res: Response, next: NextFunction) => {
  try {
    const course = db.findById('courses', req.params.id);
    if (!course) return sendError(res, 'Course not found', 404);

    // Check if batches exist for this course
    const batchCount = db.countByCondition('batches', { courseId: req.params.id });
    if (batchCount > 0) {
      return sendError(res, 'Cannot delete course with active batches', 400);
    }

    db.remove('courses', req.params.id);
    sendSuccess(res, { success: true });
  } catch (error) {
    next(error);
  }
});

// Search courses
router.get('/courses/search/:query', (req: Request, res: Response, next: NextFunction) => {
  try {
    const results = db.search('courses', ['name', 'code'], req.params.query);
    sendSuccess(res, { courses: results });
  } catch (error) {
    next(error);
  }
});

// ==================== BATCHES ====================

// GET all batches with pagination
router.get('/batches', (req: Request, res: Response, next: NextFunction) => {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 10;
    const courseId = req.query.courseId as string;

    const { offset } = db.getPaginationParams(page, limit);
    let batches;
    let total;

    if (courseId) {
      batches = db.getDatabase().prepare(`
        SELECT * FROM batches WHERE courseId = ? LIMIT ? OFFSET ?
      `).all(courseId, limit, offset);
      total = db.countByCondition('batches', { courseId });
    } else {
      batches = db.findAll('batches', limit, offset);
      total = db.count('batches');
    }

    sendSuccess(res, {
      batches,
      pagination: { page, limit, total, pages: Math.ceil(total / limit) },
    });
  } catch (error) {
    next(error);
  }
});

// GET single batch
router.get('/batches/:id', (req: Request, res: Response, next: NextFunction) => {
  try {
    const batch = db.findById('batches', req.params.id);
    if (!batch) return sendError(res, 'Batch not found', 404);
    sendSuccess(res, batch);
  } catch (error) {
    next(error);
  }
});

// POST create batch
router.post('/batches', validateRequest(CreateBatchSchema), (req: Request, res: Response, next: NextFunction) => {
  try {
    // Verify course exists
    const course = db.findById('courses', req.body.courseId);
    if (!course) return sendError(res, 'Course not found', 404);

    const newBatch = {
      id: db.generateId('b'),
      ...req.body,
      createdAt: getCurrentDate(),
      updatedAt: getCurrentDate(),
    };

    const batch = db.insert('batches', newBatch);
    sendSuccess(res, batch, 201);
  } catch (error) {
    next(error);
  }
});

// PUT update batch
router.put('/batches/:id', validateRequest(UpdateBatchSchema.partial()), (req: Request, res: Response, next: NextFunction) => {
  try {
    const batch = db.findById('batches', req.params.id);
    if (!batch) return sendError(res, 'Batch not found', 404);

    const updateData = {
      ...req.body,
      updatedAt: getCurrentDate(),
    };

    const updated = db.update('batches', req.params.id, updateData);
    sendSuccess(res, updated);
  } catch (error) {
    next(error);
  }
});

// DELETE batch
router.delete('/batches/:id', (req: Request, res: Response, next: NextFunction) => {
  try {
    const batch = db.findById('batches', req.params.id);
    if (!batch) return sendError(res, 'Batch not found', 404);

    // Check if students exist for this batch
    const studentCount = db.countByCondition('students', { batchId: req.params.id });
    if (studentCount > 0) {
      return sendError(res, 'Cannot delete batch with active students', 400);
    }

    db.remove('batches', req.params.id);
    sendSuccess(res, { success: true });
  } catch (error) {
    next(error);
  }
});

export default router;
