import { z } from 'zod';

// Course Schemas
export const CourseSchema = z.object({
  id: z.string().optional(),
  name: z.string().min(1, 'Course name is required'),
  code: z.string().min(1, 'Course code is required'),
  durationMonths: z.number().min(1, 'Duration must be at least 1 month'),
  totalFees: z.number().min(0, 'Fees must be non-negative'),
  subjects: z.array(z.string()).optional(),
  createdAt: z.string().optional(),
  updatedAt: z.string().optional(),
});

export const CreateCourseSchema = CourseSchema.omit({ id: true, createdAt: true, updatedAt: true });
export const UpdateCourseSchema = CreateCourseSchema.partial();

// Batch Schemas
export const BatchSchema = z.object({
  id: z.string().optional(),
  courseId: z.string().min(1, 'Course ID is required'),
  name: z.string().min(1, 'Batch name is required'),
  timeSlot: z.string().min(1, 'Time slot is required'),
  instructor: z.string().min(1, 'Instructor name is required'),
  maxSeats: z.number().min(1, 'Max seats must be at least 1'),
  createdAt: z.string().optional(),
  updatedAt: z.string().optional(),
});

export const CreateBatchSchema = BatchSchema.omit({ id: true, createdAt: true, updatedAt: true });
export const UpdateBatchSchema = CreateBatchSchema.partial();

// Student Schemas
export const StudentSchema = z.object({
  id: z.string().optional(),
  rollNo: z.string().optional(),
  name: z.string().min(1, 'Student name is required'),
  fatherName: z.string().optional(),
  phone: z.string().regex(/^\d{10}$/, 'Phone must be 10 digits').optional().or(z.literal('')),
  email: z.string().email().optional().or(z.literal('')),
  admissionDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Date must be YYYY-MM-DD'),
  courseId: z.string().min(1, 'Course ID is required'),
  batchId: z.string().min(1, 'Batch ID is required'),
  status: z.enum(['Active', 'Inactive', 'Passed', 'Dropped']).default('Active'),
  pcNumber: z.string().optional().or(z.literal('')),
  theory: z.number().min(0).max(100).optional(),
  practical: z.number().min(0).max(100).optional(),
  viva: z.number().min(0).max(100).optional(),
  remarks: z.string().optional(),
  createdAt: z.string().optional(),
  updatedAt: z.string().optional(),
});

export const CreateStudentSchema = StudentSchema.omit({ id: true, rollNo: true, createdAt: true, updatedAt: true });
export const UpdateStudentSchema = CreateStudentSchema.partial();

// Receipt Schemas
export const ReceiptSchema = z.object({
  id: z.string().optional(),
  receiptNumber: z.string().optional(),
  studentId: z.string().min(1, 'Student ID is required'),
  amountPaid: z.number().min(0, 'Amount must be non-negative'),
  paymentDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Date must be YYYY-MM-DD'),
  paymentMode: z.enum(['Cash', 'Cheque', 'Online', 'Bank Transfer']).default('Cash'),
  remarks: z.string().optional(),
  createdAt: z.string().optional(),
});

export const CreateReceiptSchema = ReceiptSchema.omit({ id: true, receiptNumber: true, createdAt: true });
export const UpdateReceiptSchema = CreateReceiptSchema.partial();

// Attendance Schemas
export const AttendanceSchema = z.object({
  id: z.string().optional(),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Date must be YYYY-MM-DD'),
  studentId: z.string().min(1, 'Student ID is required'),
  status: z.enum(['Present', 'Absent', 'Leave']).default('Present'),
  remarks: z.string().optional(),
  createdAt: z.string().optional(),
});

export const BulkAttendanceSchema = z.array(AttendanceSchema.omit({ id: true, createdAt: true }));

// Teacher Schemas
export const TeacherSchema = z.object({
  id: z.string().optional(),
  name: z.string().min(1, 'Teacher name is required'),
  role: z.string().min(1, 'Role is required'),
  phone: z.string().regex(/^\d{10}$/, 'Phone must be 10 digits').optional().or(z.literal('')),
  email: z.string().email().optional().or(z.literal('')),
  qualification: z.string().optional(),
  monthlySalary: z.number().min(0, 'Salary must be non-negative'),
  status: z.enum(['Active', 'Inactive', 'On Leave']).default('Active'),
  createdAt: z.string().optional(),
  updatedAt: z.string().optional(),
});

export const CreateTeacherSchema = TeacherSchema.omit({ id: true, createdAt: true, updatedAt: true });
export const UpdateTeacherSchema = CreateTeacherSchema.partial();

// Salary Schemas
export const SalarySchema = z.object({
  id: z.string().optional(),
  teacherId: z.string().min(1, 'Teacher ID is required'),
  amount: z.number().min(0, 'Amount must be non-negative'),
  month: z.string(),
  paymentDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Date must be YYYY-MM-DD'),
  paymentMode: z.enum(['Cash', 'Cheque', 'Online', 'Bank Transfer']).default('Cash'),
  status: z.enum(['Pending', 'Paid', 'Cancelled']).default('Pending'),
  remarks: z.string().optional(),
  createdAt: z.string().optional(),
  updatedAt: z.string().optional(),
});

export const CreateSalarySchema = SalarySchema.omit({ id: true, createdAt: true, updatedAt: true });
export const UpdateSalarySchema = CreateSalarySchema.partial();

// PC Schemas
export const PCSchema = z.object({
  id: z.string().optional(),
  pcName: z.string().min(1, 'PC name is required'),
  status: z.enum(['Available', 'In-Use', 'Maintenance']).default('Available'),
  currentStudentId: z.string().optional().nullable(),
  createdAt: z.string().optional(),
  updatedAt: z.string().optional(),
});

export const CreatePCSchema = PCSchema.omit({ id: true, createdAt: true, updatedAt: true });
export const UpdatePCSchema = CreatePCSchema.partial();

// Teacher Attendance Schemas
export const TeacherAttendanceSchema = z.object({
  id: z.string().optional(),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Date must be YYYY-MM-DD'),
  teacherId: z.string().min(1, 'Teacher ID is required'),
  status: z.enum(['Present', 'Absent', 'Leave']).default('Present'),
  remarks: z.string().optional(),
  createdAt: z.string().optional(),
});

export const BulkTeacherAttendanceSchema = z.array(TeacherAttendanceSchema.omit({ id: true, createdAt: true }));

// Types exported from schemas
export type Course = z.infer<typeof CourseSchema>;
export type CreateCourse = z.infer<typeof CreateCourseSchema>;
export type UpdateCourse = z.infer<typeof UpdateCourseSchema>;

export type Batch = z.infer<typeof BatchSchema>;
export type CreateBatch = z.infer<typeof CreateBatchSchema>;
export type UpdateBatch = z.infer<typeof UpdateBatchSchema>;

export type Student = z.infer<typeof StudentSchema>;
export type CreateStudent = z.infer<typeof CreateStudentSchema>;
export type UpdateStudent = z.infer<typeof UpdateStudentSchema>;

export type Receipt = z.infer<typeof ReceiptSchema>;
export type CreateReceipt = z.infer<typeof CreateReceiptSchema>;
export type UpdateReceipt = z.infer<typeof UpdateReceiptSchema>;

export type Attendance = z.infer<typeof AttendanceSchema>;
export type BulkAttendance = z.infer<typeof BulkAttendanceSchema>;

export type Teacher = z.infer<typeof TeacherSchema>;
export type CreateTeacher = z.infer<typeof CreateTeacherSchema>;
export type UpdateTeacher = z.infer<typeof UpdateTeacherSchema>;

export type Salary = z.infer<typeof SalarySchema>;
export type CreateSalary = z.infer<typeof CreateSalarySchema>;
export type UpdateSalary = z.infer<typeof UpdateSalarySchema>;

export type PC = z.infer<typeof PCSchema>;
export type CreatePC = z.infer<typeof CreatePCSchema>;
export type UpdatePC = z.infer<typeof UpdatePCSchema>;

export type TeacherAttendance = z.infer<typeof TeacherAttendanceSchema>;
export type BulkTeacherAttendance = z.infer<typeof BulkTeacherAttendanceSchema>;
