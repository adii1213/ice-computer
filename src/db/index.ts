import Database from 'better-sqlite3';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const DB_PATH = path.join(process.cwd(), 'ice_academy.db');

export let db: Database.Database;

export function initializeDatabase() {
  db = new Database(DB_PATH);
  db.pragma('journal_mode = WAL');
  db.pragma('foreign_keys = ON');

  // Create tables if they don't exist
  db.exec(`
    CREATE TABLE IF NOT EXISTS courses (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL UNIQUE,
      code TEXT NOT NULL UNIQUE,
      durationMonths INTEGER NOT NULL,
      totalFees REAL NOT NULL,
      subjects TEXT,
      createdAt TEXT DEFAULT CURRENT_TIMESTAMP,
      updatedAt TEXT DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS batches (
      id TEXT PRIMARY KEY,
      courseId TEXT NOT NULL,
      name TEXT NOT NULL,
      timeSlot TEXT NOT NULL,
      instructor TEXT NOT NULL,
      maxSeats INTEGER NOT NULL,
      createdAt TEXT DEFAULT CURRENT_TIMESTAMP,
      updatedAt TEXT DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY(courseId) REFERENCES courses(id)
    );

    CREATE TABLE IF NOT EXISTS students (
      id TEXT PRIMARY KEY,
      rollNo TEXT UNIQUE NOT NULL,
      name TEXT NOT NULL,
      fatherName TEXT,
      phone TEXT,
      email TEXT,
      admissionDate TEXT NOT NULL,
      courseId TEXT NOT NULL,
      batchId TEXT NOT NULL,
      status TEXT DEFAULT 'Active',
      pcNumber TEXT,
      theory REAL DEFAULT 0,
      practical REAL DEFAULT 0,
      viva REAL DEFAULT 0,
      remarks TEXT,
      createdAt TEXT DEFAULT CURRENT_TIMESTAMP,
      updatedAt TEXT DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY(courseId) REFERENCES courses(id),
      FOREIGN KEY(batchId) REFERENCES batches(id)
    );

    CREATE TABLE IF NOT EXISTS receipts (
      id TEXT PRIMARY KEY,
      receiptNumber TEXT UNIQUE NOT NULL,
      studentId TEXT NOT NULL,
      amountPaid REAL NOT NULL,
      paymentDate TEXT NOT NULL,
      paymentMode TEXT DEFAULT 'Cash',
      remarks TEXT,
      createdAt TEXT DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY(studentId) REFERENCES students(id)
    );

    CREATE TABLE IF NOT EXISTS attendance (
      id TEXT PRIMARY KEY,
      date TEXT NOT NULL,
      studentId TEXT NOT NULL,
      status TEXT NOT NULL,
      remarks TEXT,
      createdAt TEXT DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY(studentId) REFERENCES students(id),
      UNIQUE(date, studentId)
    );

    CREATE TABLE IF NOT EXISTS pcs (
      id TEXT PRIMARY KEY,
      pcName TEXT NOT NULL UNIQUE,
      status TEXT DEFAULT 'Available',
      currentStudentId TEXT,
      createdAt TEXT DEFAULT CURRENT_TIMESTAMP,
      updatedAt TEXT DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY(currentStudentId) REFERENCES students(id)
    );

    CREATE TABLE IF NOT EXISTS teachers (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      role TEXT NOT NULL,
      phone TEXT,
      email TEXT,
      qualification TEXT,
      monthlySalary REAL DEFAULT 0,
      status TEXT DEFAULT 'Active',
      createdAt TEXT DEFAULT CURRENT_TIMESTAMP,
      updatedAt TEXT DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS salaries (
      id TEXT PRIMARY KEY,
      teacherId TEXT NOT NULL,
      amount REAL NOT NULL,
      month TEXT NOT NULL,
      paymentDate TEXT NOT NULL,
      paymentMode TEXT DEFAULT 'Cash',
      status TEXT DEFAULT 'Pending',
      remarks TEXT,
      createdAt TEXT DEFAULT CURRENT_TIMESTAMP,
      updatedAt TEXT DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY(teacherId) REFERENCES teachers(id)
    );

    CREATE TABLE IF NOT EXISTS teacherAttendance (
      id TEXT PRIMARY KEY,
      date TEXT NOT NULL,
      teacherId TEXT NOT NULL,
      status TEXT NOT NULL,
      remarks TEXT,
      createdAt TEXT DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY(teacherId) REFERENCES teachers(id),
      UNIQUE(date, teacherId)
    );

    CREATE TABLE IF NOT EXISTS closedDates (
      id TEXT PRIMARY KEY,
      date TEXT UNIQUE NOT NULL,
      reason TEXT,
      createdAt TEXT DEFAULT CURRENT_TIMESTAMP
    );

    CREATE INDEX IF NOT EXISTS idx_students_course ON students(courseId);
    CREATE INDEX IF NOT EXISTS idx_students_batch ON students(batchId);
    CREATE INDEX IF NOT EXISTS idx_students_status ON students(status);
    CREATE INDEX IF NOT EXISTS idx_receipts_student ON receipts(studentId);
    CREATE INDEX IF NOT EXISTS idx_receipts_date ON receipts(paymentDate);
    CREATE INDEX IF NOT EXISTS idx_attendance_date ON attendance(date);
    CREATE INDEX IF NOT EXISTS idx_attendance_student ON attendance(studentId);
    CREATE INDEX IF NOT EXISTS idx_batches_course ON batches(courseId);
    CREATE INDEX IF NOT EXISTS idx_salaries_teacher ON salaries(teacherId);
    CREATE INDEX IF NOT EXISTS idx_teacher_attendance_date ON teacherAttendance(date);
  `);

  console.log('✅ Database initialized successfully');
  return db;
}

export function getDatabase(): Database.Database {
  if (!db) {
    return initializeDatabase();
  }
  return db;
}

export function closeDatabase() {
  if (db) {
    db.close();
  }
}
