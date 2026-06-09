import { Course, Batch, Student, FeeReceipt, AttendanceRecord, LabPC, DashboardStats, SalaryRecord, Teacher } from "./types";

const fetchOrThrow = async <T>(url: string, options?: RequestInit): Promise<T> => {
  const res = await fetch(url, options);
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: "Unknown network error" }));
    throw new Error(err.error || "Request failed");
  }
  return res.json() as Promise<T>;
};

export const api = {
  getDatabase: () => fetchOrThrow<{
    courses: Course[];
    batches: Batch[];
    students: Student[];
    receipts: FeeReceipt[];
    attendance: AttendanceRecord[];
    pcs: LabPC[];
    salaries: SalaryRecord[];
    teachers: Teacher[];
    closedDates?: string[];
  }>("/api/database"),

  getStats: () => fetchOrThrow<DashboardStats>("/api/dashboard-stats"),

  toggleClosedDate: (date: string, closed: boolean) =>
    fetchOrThrow<{ success: boolean; closedDates: string[] }>("/api/closed-dates", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ date, closed })
    }),

  // Courses
  createCourse: (course: Partial<Course>) => 
    fetchOrThrow<Course>("/api/courses", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(course)
    }),

  updateCourse: (id: string, course: Partial<Course>) =>
    fetchOrThrow<Course>(`/api/courses/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(course)
    }),

  // Batches
  createBatch: (batch: Partial<Batch>) =>
    fetchOrThrow<Batch>("/api/batches", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(batch)
    }),

  // Students
  createStudent: (student: Partial<Student>) =>
    fetchOrThrow<Student>("/api/students", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(student)
    }),

  updateStudent: (id: string, student: Partial<Student>) =>
    fetchOrThrow<Student>(`/api/students/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(student)
    }),

  deleteStudent: (id: string) =>
    fetchOrThrow<{ success: boolean }>(`/api/students/${id}`, {
      method: "DELETE"
    }),

  // Fee Receipts
  createReceipt: (receipt: Partial<FeeReceipt>) =>
    fetchOrThrow<FeeReceipt>("/api/receipts", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(receipt)
    }),

  // Attendance
  logAttendance: (attendancePack: { date: string; studentId: string; status: 'Present' | 'Absent' | 'Late'; remarks?: string }[]) =>
    fetchOrThrow<{ success: boolean }>("/api/attendance", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(attendancePack)
    }),

  logSingleAttendance: (attendanceRecord: { date: string; studentId: string; status: 'Present' | 'Absent' | 'Late'; remarks?: string }) =>
    fetchOrThrow<{ success: boolean }>("/api/attendance", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(attendanceRecord)
    }),

  // Lab PCs
  togglePCMaintenance: (pcId: string) =>
    fetchOrThrow<LabPC>(`/api/pcs/${pcId}/toggle`, { method: "POST" }),

  allocatePC: (pcId: string, studentId: string) =>
    fetchOrThrow<{ pc: LabPC; student: Student }>(`/api/pcs/${pcId}/allocate`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ studentId })
    }),

  releasePC: (pcId: string) =>
    fetchOrThrow<LabPC>(`/api/pcs/${pcId}/release`, { method: "POST" }),

  // AI Helpers
  generateAICertificate: (payload: {
    studentName: string;
    courseName: string;
    subjects: string[];
    grades: { theory: number; practical: number; viva: number };
    attendancePercent: number;
  }) => fetchOrThrow<{
    evaluation: string;
    letter: string;
    courseCareerMatch: string;
  }>("/api/ai/certificate", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload)
  }),

  queryAICounselor: (query: string, studentContext?: any) =>
    fetchOrThrow<{ answer: string }>("/api/ai/counsel", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ query, studentContext })
    }),

  // Salaries Management Backend Sync
  getSalaries: () =>
    fetchOrThrow<SalaryRecord[]>("/api/salaries"),

  createSalary: (salary: Partial<SalaryRecord>) =>
    fetchOrThrow<SalaryRecord>("/api/salaries", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(salary)
    }),

  updateSalary: (id: string, salary: Partial<SalaryRecord>) =>
    fetchOrThrow<SalaryRecord>(`/api/salaries/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(salary)
    }),

  deleteSalary: (id: string) =>
    fetchOrThrow<{ success: boolean }>(`/api/salaries/${id}`, {
      method: "DELETE"
    }),

  // Teachers API
  getTeachers: () =>
    fetchOrThrow<Teacher[]>("/api/teachers"),

  createTeacher: (teacher: Partial<Teacher>) =>
    fetchOrThrow<Teacher>("/api/teachers", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(teacher)
    }),

  updateTeacher: (id: string, teacher: Partial<Teacher>) =>
    fetchOrThrow<Teacher>(`/api/teachers/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(teacher)
    }),

  deleteTeacher: (id: string) =>
    fetchOrThrow<{ success: boolean }>(`/api/teachers/${id}`, {
      method: "DELETE"
    }),

  // Teachers Attendance API
  getTeacherAttendance: () =>
    fetchOrThrow<{ id: string; date: string; teacherId: string; status: 'Present' | 'Absent' | 'Late'; remarks?: string }[]>("/api/teacher-attendance"),

  logTeacherAttendance: (attendancePack: { date: string; teacherId: string; status: 'Present' | 'Absent' | 'Late'; remarks?: string }[]) =>
    fetchOrThrow<{ success: boolean }>("/api/teacher-attendance", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(attendancePack)
    })
};

