/**
 * Types & Interfaces for the ICE Computer Academy Management System
 */

export interface Course {
  id: string;
  name: string;
  code: string;
  durationMonths: number;
  totalFees: number;
  subjects: string[];
}

export interface Batch {
  id: string;
  name: string;
  timeSlot: string; // e.g. "08:00 AM - 10:00 AM"
  instructor: string;
  maxSeats: number;
}

export interface Student {
  id: string;
  rollNo: string; // e.g. "ICE-2026-001"
  name: string;
  fatherName: string;
  phone: string;
  email?: string;
  admissionDate: string; // YYYY-MM-DD
  courseId: string;
  batchId: string;
  status: 'Active' | 'Completed' | 'Dropped';
  pcNumber?: string; // Assigned Lab PC if any (e.g., "PC-04")
  grades?: {
    theory?: number; // 0-100
    practical?: number; // 0-100
    viva?: number; // 0-100
    remarks?: string;
  };
}

export interface FeeReceipt {
  id: string;
  receiptNumber: string; // e.g. "REC-9041"
  studentId: string;
  amountPaid: number;
  paymentDate: string; // YYYY-MM-DD
  paymentMode: 'Cash' | 'UPI' | 'NetBanking' | 'Card';
  remarks?: string;
}

export interface AttendanceRecord {
  id: string;
  date: string; // YYYY-MM-DD
  studentId: string;
  status: 'Present' | 'Absent' | 'Late';
  remarks?: string;
}

export interface LabPC {
  id: string; // e.g., "PC-01"
  name: string; // e.g., "System-01"
  status: 'Available' | 'In-Use' | 'Maintenance';
  currentStudentId?: string;
  operatingSystem: string; // e.g., "Windows 11", "Ubuntu"
  installedSoftware: string[]; // e.g., ["MS Office", "VS Code", "Tally Prime"]
}

export interface DashboardStats {
  totalStudents: number;
  activeStudents: number;
  totalCourses: number;
  totalBatches: number;
  totalRevenue: number;
  activeLabPCs: number;
}

export interface SalaryRecord {
  id: string;
  staffName: string;
  role: string;
  amount: number;
  month: string;
  paymentDate: string;
  paymentMode: 'Cash' | 'Online' | 'Bank Transfer';
  status: 'Paid' | 'Pending';
  remarks?: string;
}

export interface Teacher {
  id: string;
  name: string;
  role: string;
  phone: string;
  qualification: string;
  monthlySalary: number;
  status: 'Active' | 'Inactive';
}

