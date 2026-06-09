import React, { useState, useEffect } from "react";
import { 
  Monitor, 
  Users, 
  BookOpen, 
  Award, 
  IndianRupee, 
  Layers, 
  Home, 
  Menu, 
  X, 
  Plus, 
  Check, 
  UserPlus, 
  LogOut, 
  RefreshCw,
  Search,
  CheckCircle,
  HelpCircle,
  Sparkles,
  UserCheck,
  Wallet,
  CalendarCheck
} from "lucide-react";

import { api } from "./api";
import { Course, Batch, Student, FeeReceipt, LabPC, DashboardStats, SalaryRecord, AttendanceRecord, Teacher } from "./types";

// Inner view modules
import Dashboard from "./components/Dashboard";
import StudentsList from "./components/StudentsList";
import FeesManager from "./components/FeesManager";
import CourseManager from "./components/CourseManager";
import AttendanceManager from "./components/AttendanceManager";
import SalaryManager from "./components/SalaryManager";

export default function App() {
  // Navigation State
  const [activeTab, setActiveTab] = useState<string>("dashboard");
  const [mobileMenuOpen, setMobileMenuOpen] = useState<boolean>(false);

  // User/Admin Session System state
  const [userRole, setUserRole] = useState<'admin' | 'student'>('admin');

  // Core Database States
  const [courses, setCourses] = useState<Course[]>([]);
  const [batches, setBatches] = useState<Batch[]>([]);
  const [students, setStudents] = useState<Student[]>([]);
  const [receipts, setReceipts] = useState<FeeReceipt[]>([]);
  const [pcs, setPcs] = useState<LabPC[]>([]);
  const [attendance, setAttendance] = useState<AttendanceRecord[]>([]);
  const [salaries, setSalaries] = useState<SalaryRecord[]>([]);
  const [teachers, setTeachers] = useState<Teacher[]>([]);
  const [closedDates, setClosedDates] = useState<string[]>([]);
  const [stats, setStats] = useState<DashboardStats>({
    totalStudents: 0,
    activeStudents: 0,
    totalCourses: 0,
    totalBatches: 0,
    totalRevenue: 0,
    activeLabPCs: 0
  });

  // UI Utilities states
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [feedbackMsg, setFeedbackMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Student registration and editing Modal states
  const [showStudentModal, setShowStudentModal] = useState<boolean>(false);
  const [editingStudent, setEditingStudent] = useState<Student | null>(null);

  // Student Form fields
  const [stName, setStName] = useState("");
  const [stFatherName, setStFatherName] = useState("");
  const [stPhone, setStPhone] = useState("");
  const [stEmail, setStEmail] = useState("");
  const [stCourseId, setStCourseId] = useState("");
  const [stBatchId, setStBatchId] = useState("");
  const [stStatus, setStStatus] = useState<'Active' | 'Completed' | 'Dropped'>("Active");
  const [stPcNumber, setStPcNumber] = useState("");
  
  // Student Grades modal controls (for performance indexing)
  const [stTheoryGrade, setStTheoryGrade] = useState("0");
  const [stPracticalGrade, setStPracticalGrade] = useState("0");
  const [stVivaGrade, setStVivaGrade] = useState("0");
  const [stRemarks, setStRemarks] = useState("");

  // Sync effect to get database lists on mount
  const syncDatabase = async () => {
    setIsLoading(true);
    try {
      const data = await api.getDatabase();
      setCourses(data.courses);
      setBatches(data.batches);
      setStudents(data.students);
      setReceipts(data.receipts);
      setPcs(data.pcs);
      setAttendance(data.attendance || []);
      setSalaries(data.salaries || []);
      setTeachers(data.teachers || []);
      setClosedDates(data.closedDates || []);

      const dashboardStats = await api.getStats();
      setStats(dashboardStats);
    } catch (err: any) {
      console.error("Database connection failure:", err);
      triggerToast("error", "Failed to load database. Falling back to default records.");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    syncDatabase();
  }, []);

  const triggerToast = (type: 'success' | 'error', text: string) => {
    setFeedbackMsg({ type, text });
    setTimeout(() => {
      setFeedbackMsg(null);
    }, 4000);
  };

  // 1. ADD / EDIT STUDENT HANDLER
  const openStudentModalAdd = () => {
    setEditingStudent(null);
    setStName("");
    setStFatherName("");
    setStPhone("");
    setStEmail("");
    
    // Autofill initial course streams and batches safely
    setStCourseId(courses.length > 0 ? courses[0].id : "");
    setStBatchId(batches.length > 0 ? batches[0].id : "");
    setStStatus("Active");
    setStPcNumber("");
    
    // Reset grades
    setStTheoryGrade("0");
    setStPracticalGrade("0");
    setStVivaGrade("0");
    setStRemarks("");

    setShowStudentModal(true);
  };

  const openStudentModalEdit = (student: Student) => {
    setEditingStudent(student);
    setStName(student.name);
    setStFatherName(student.fatherName);
    setStPhone(student.phone);
    setStEmail(student.email || "");
    setStCourseId(student.courseId);
    setStBatchId(student.batchId);
    setStStatus(student.status);
    setStPcNumber(student.pcNumber || "");
    
    // Set grades parameters from student
    if (student.grades) {
      setStTheoryGrade(String(student.grades.theory || "0"));
      setStPracticalGrade(String(student.grades.practical || "0"));
      setStVivaGrade(String(student.grades.viva || "0"));
      setStRemarks(student.grades.remarks || "");
    } else {
      setStTheoryGrade("0");
      setStPracticalGrade("0");
      setStVivaGrade("0");
      setStRemarks("");
    }

    setShowStudentModal(true);
  };

  const handleStudentFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!stName || !stCourseId || !stBatchId) {
      triggerToast("error", "Please provide name, course and batch slot details.");
      return;
    }

    const payload = {
      name: stName,
      fatherName: stFatherName,
      phone: stPhone,
      email: stEmail,
      courseId: stCourseId,
      batchId: stBatchId,
      status: stStatus,
      pcNumber: stPcNumber,
      grades: {
        theory: Number(stTheoryGrade) || 0,
        practical: Number(stPracticalGrade) || 0,
        viva: Number(stVivaGrade) || 0,
        remarks: stRemarks
      }
    };

    try {
      if (editingStudent) {
        // Update
        await api.updateStudent(editingStudent.id, payload);
        triggerToast("success", `Updated admission index for ${stName} cleanly!`);
      } else {
        // Create
        await api.createStudent(payload);
        triggerToast("success", `Successfully registered ${stName} at ICE Computer Chauri Chaura!`);
      }
      setShowStudentModal(false);
      await syncDatabase();
    } catch (err: any) {
      triggerToast("error", err.message || "Failed to commit student profile.");
    }
  };

  const handleDeleteStudent = async (id: string) => {
    try {
      await api.deleteStudent(id);
      triggerToast("success", "Removed student registration entry.");
      await syncDatabase();
    } catch (err: any) {
      triggerToast("error", err.message || "Failed to clear student.");
    }
  };

  // 2. COURSE STREAM CREATOR
  const handleRegisterCourse = async (coursePayload: Partial<Course>) => {
    try {
      await api.createCourse(coursePayload);
      triggerToast("success", `Added Stream: ${coursePayload.name}`);
      await syncDatabase();
    } catch (err: any) {
      triggerToast("error", "Error setting up course profile.");
    }
  };

  const handleUpdateCourse = async (id: string, coursePayload: Partial<Course>) => {
    try {
      await api.updateCourse(id, coursePayload);
      triggerToast("success", `Updated Stream: ${coursePayload.name}`);
      await syncDatabase();
    } catch (err: any) {
      triggerToast("error", "Error updating course profile.");
    }
  };

  // 3. SCHEDULING BATCH SLOT CREATOR
  const handleScheduleBatch = async (batchPayload: Partial<Batch>) => {
    try {
      await api.createBatch(batchPayload);
      triggerToast("success", `Created Batch: ${batchPayload.name}`);
      await syncDatabase();
    } catch (err: any) {
      triggerToast("error", "Failed to schedule batch slot.");
    }
  };

  // 4. TRANSACTION BILLER
  const handleIssueReceipt = async (receiptPayload: any) => {
    try {
      await api.createReceipt(receiptPayload);
      triggerToast("success", `Successfully billed ₹${receiptPayload.amountPaid} installment!`);
      await syncDatabase();
    } catch (err: any) {
      triggerToast("error", "Account receipt validation failed.");
    }
  };

  // 5. SYSTEMS LAB ASSIGNERS & MAINTENANCE
  const handleTogglePCMaintenance = async (pcId: string) => {
    try {
      await api.togglePCMaintenance(pcId);
      triggerToast("success", `Toggled laboratory service state for ${pcId}`);
      await syncDatabase();
    } catch (err) {
      triggerToast("error", "Failed to toggle pc state.");
    }
  };

  const handleAllocatePC = async (pcId: string, studentId: string) => {
    try {
      await api.allocatePC(pcId, studentId);
      triggerToast("success", `Assigned system terminal ${pcId} success!`);
      await syncDatabase();
    } catch (err) {
      triggerToast("error", "Terminal allocation index failure.");
    }
  };

  const handleReleasePC = async (pcId: string) => {
    try {
      await api.releasePC(pcId);
      triggerToast("success", `Free terminal seat ${pcId} is ready.`);
      await syncDatabase();
    } catch (err) {
      triggerToast("error", "System terminal release has encountered an error.");
    }
  };

  // 4.5 ATTENDANCE SYNC LOGS
  const handleLogAttendance = async (attendancePack: any) => {
    try {
      await api.logAttendance(attendancePack);
      triggerToast("success", "Attendance register committed successfully!");
      await syncDatabase();
    } catch (err: any) {
      triggerToast("error", "Failed to preserve attendance logs.");
      throw err;
    }
  };

  const handleToggleClosedDate = async (date: string, closed: boolean) => {
    try {
      const res = await api.toggleClosedDate(date, closed);
      setClosedDates(res.closedDates || []);
      triggerToast("success", closed ? "Center marked as CLOSED (छुट्टी) for this date" : "Center marked as OPEN/ACTIVE for this date");
      await syncDatabase();
    } catch (err: any) {
      triggerToast("error", "Failed to update center operational status.");
    }
  };

  // 4.6 STAFF PAYROLL HANDLING
  const handleCreateSalary = async (salaryPayload: any) => {
    try {
      await api.createSalary(salaryPayload);
      triggerToast("success", `Processed Salary Slip for ${salaryPayload.staffName}`);
      await syncDatabase();
    } catch (err: any) {
      triggerToast("error", "Failed to lodge staff salary pay slip.");
    }
  };

  const handleUpdateSalary = async (id: string, salaryPayload: any) => {
    try {
      await api.updateSalary(id, salaryPayload);
      triggerToast("success", "Updated salary voucher ledger state.");
      await syncDatabase();
    } catch (err: any) {
      triggerToast("error", "Failed to update salary status.");
    }
  };

  const handleDeleteSalary = async (id: string) => {
    try {
      await api.deleteSalary(id);
      triggerToast("success", "Deleted staff salary slip.");
      await syncDatabase();
    } catch (err: any) {
      triggerToast("error", "Error removing salary entry.");
    }
  };

  // 6. TEACHER CRUD ACTIONS
  const handleCreateTeacher = async (teacherPayload: any) => {
    try {
      await api.createTeacher(teacherPayload);
      triggerToast("success", `Registered teacher profile for ${teacherPayload.name}`);
      await syncDatabase();
    } catch (err: any) {
      triggerToast("error", "Failed to register teacher.");
    }
  };

  const handleUpdateTeacher = async (id: string, teacherPayload: any) => {
    try {
      await api.updateTeacher(id, teacherPayload);
      triggerToast("success", "Updated teacher profile successfully.");
      await syncDatabase();
    } catch (err: any) {
      triggerToast("error", "Failed to update teacher profile.");
    }
  };

  const handleDeleteTeacher = async (id: string) => {
    try {
      await api.deleteTeacher(id);
      triggerToast("success", "Deleted teacher profile.");
      await syncDatabase();
    } catch (err: any) {
      triggerToast("error", "Failed to delete teacher profile.");
    }
  };


  // Sidebar Menu links
  const navigationLinks = [
    { id: "dashboard", label: "Academy Dashboard", icon: Home },
    { id: "students", label: "Students Registry", icon: Users },
    { id: "fees", label: "Accounts Ledger", icon: IndianRupee },
    { id: "courses", label: "Course & Batches Catalog", icon: BookOpen },
    ...(userRole === "admin" ? [
      { id: "attendance", label: "Attendance Register", icon: CalendarCheck },
      { id: "salaries", label: "Staff Salaries", icon: Wallet }
    ] : [])
  ];

  return (
    <div className="min-h-screen bg-zinc-50 flex flex-col md:flex-row text-zinc-800 font-sans antialiased" id="ice-main-shell">
      
      {/* Toast Feedback banner */}
      {feedbackMsg && (
        <div 
          id="toast-floating-banner"
          className={`fixed top-4 right-4 z-50 px-4 py-3.5 rounded-xl border shadow-xl flex items-center gap-2.5 max-w-sm transition-all duration-300 transform translate-y-0 ${
            feedbackMsg.type === 'success' 
              ? "bg-emerald-50 text-emerald-800 border-emerald-200" 
              : "bg-red-50 text-red-800 border-red-200"
          }`}
        >
          <span className="text-sm font-semibold">{feedbackMsg.text}</span>
        </div>
      )}
      {/* MOBILE HEADER BAR */}
      <header className="md:hidden bg-[#0c0d12] text-white border-b border-zinc-805 px-5 py-4 flex items-center justify-between no-print shadow-md" id="mobile-header">
        <div className="flex items-center gap-3">
          <div className="bg-gradient-to-tr from-indigo-500 to-indigo-600 text-white px-2.5 py-1 rounded-lg text-sm tracking-widest font-black font-mono">
            ICE
          </div>
          <div>
            <h1 className="text-xs font-extrabold tracking-tight text-white uppercase">ICE Computer</h1>
            <p className="text-[9px] text-zinc-400 font-bold tracking-widest">Chauri Chaura</p>
          </div>
        </div>

        <button 
          id="mobile-menu-trigger"
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)} 
          className="p-2 border border-zinc-800 rounded-xl text-zinc-300 bg-zinc-900 hover:bg-zinc-850 transition cursor-pointer"
        >
          {mobileMenuOpen ? <X className="h-4.5 w-4.5" /> : <Menu className="h-4.5 w-4.5" />}
        </button>
      </header>

      {/* SIDEBAR NAVIGATION PANEL (Sticky fixed, does not scroll with pages) */}
      <aside 
        id="navigation-sidebar"
        className={`w-full md:w-72 bg-[#0c0d12] text-zinc-300 md:m-4 md:mr-0 md:sticky md:top-4 md:h-[calc(100vh-2rem)] md:overflow-hidden border border-zinc-800/80 md:rounded-3xl p-5 flex flex-col justify-between shrink-0 transition-all duration-300 no-print shadow-2xl ${
          mobileMenuOpen ? "fixed inset-0 z-50 bg-[#0c0d12]" : "hidden md:flex"
        }`}
      >
        <div className="space-y-8" id="sidebar-top">
          {/* Logo element */}
          <div className="flex items-center justify-between border-b border-zinc-800/85 pb-5" id="sidebar-logo">
            <div className="flex items-center gap-3">
              <div className="bg-gradient-to-tr from-indigo-500 to-indigo-600 text-white px-3 py-1.5 rounded-xl text-md tracking-wider font-black font-mono shadow-md shadow-indigo-600/10">
                ICE
              </div>
              <div>
                <h1 className="text-white font-black tracking-tight text-sm uppercase">ICE Computer</h1>
                <p className="text-[9px] text-zinc-500 font-bold uppercase tracking-wider">Chauri Chaura</p>
              </div>
            </div>

            {/* Mobile close link inside drawer */}
            {mobileMenuOpen && (
              <button 
                onClick={() => setMobileMenuOpen(false)} 
                className="p-1.5 border border-zinc-800 rounded-lg text-zinc-400 hover:text-white bg-zinc-900"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          {/* Links structure */}
          <nav className="space-y-1.5" id="nav-item-list">
            {navigationLinks.map(link => {
              const LinkIcon = link.icon;
              const isSelected = activeTab === link.id;
              return (
                <button
                  id={`sidebar-link-${link.id}`}
                  key={link.id}
                  onClick={() => {
                    setActiveTab(link.id);
                    setMobileMenuOpen(false);
                  }}
                  className={`w-full flex items-center gap-3 px-3.5 py-3 rounded-xl text-xs font-bold tracking-wide transition-all cursor-pointer text-left ${
                    isSelected 
                      ? "bg-indigo-600 text-white shadow-lg shadow-indigo-600/20 scale-102" 
                      : "text-zinc-400 hover:text-white hover:bg-zinc-900/40"
                  }`}
                >
                  <LinkIcon className={`h-4.5 w-4.5 ${isSelected ? 'text-white' : 'text-zinc-500'}`} />
                  {link.label}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Sidebar Footer credit center */}
        <div className="border-t border-zinc-800/85 pt-4 space-y-4" id="sidebar-footer-group">
          
          <div className="space-y-2">
            <div className="flex items-center gap-2 px-1">
              <span className="relative flex h-1.5 w-1.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-emerald-500"></span>
              </span>
              <span className="text-[9px] text-zinc-500 font-bold tracking-widest uppercase">Live ledger synced</span>
            </div>
            
            <button
              id="sidebar-reload-db-btn"
              onClick={syncDatabase}
              className="w-full text-zinc-300 hover:text-white hover:bg-zinc-900 rounded-xl py-2 text-[10px] font-bold transition flex items-center justify-center gap-1.5 border border-zinc-850 bg-zinc-950 cursor-pointer active:scale-98 shadow-4xs"
            >
              <RefreshCw className="h-3 w-3 text-zinc-500" />
              Reload Sync Engine
            </button>
          </div>
        </div>
      </aside>

      {/* CORE CONTENT SHELL PANEL */}
      <main className="flex-1 p-4 md:p-8 overflow-y-auto w-full max-w-full transition animate-fade-in" id="workspace-main-content">
        
        {isLoading ? (
          <div className="flex flex-col items-center justify-center py-32" id="workspace-loader">
            <RefreshCw className="h-8 w-8 text-indigo-600 animate-spin" />
            <p className="text-zinc-650 text-xs font-bold mt-4">Connecting to ICE Computer Chauri Chaura database...</p>
          </div>
        ) : (
          /* Route switchboard */
          <div className="space-y-4" id="view-router">
            {activeTab === "dashboard" && (
              <Dashboard 
                stats={stats} 
                students={students} 
                courses={courses}
                batches={batches}
                receipts={receipts}
                onNavigate={(tab) => setActiveTab(tab)}
                onQuickAdmission={openStudentModalAdd}
                userRole={userRole}
              />
            )}

            {activeTab === "students" && (
              <StudentsList 
                students={students} 
                courses={courses} 
                batches={batches} 
                onEditStudent={openStudentModalEdit}
                onDeleteStudent={handleDeleteStudent}
                onAddAdmission={openStudentModalAdd}
                userRole={userRole}
              />
            )}

            {activeTab === "fees" && (
              <FeesManager 
                receipts={receipts} 
                students={students} 
                courses={courses} 
                onCreateReceipt={handleIssueReceipt}
                salaries={salaries}
                userRole={userRole}
              />
            )}

            {activeTab === "courses" && (
              <CourseManager 
                courses={courses} 
                batches={batches} 
                onCreateCourse={handleRegisterCourse}
                onUpdateCourse={handleUpdateCourse}
                onCreateBatch={handleScheduleBatch}
                userRole={userRole}
              />
            )}

            {activeTab === "attendance" && (
              <AttendanceManager 
                students={students}
                batches={batches}
                attendance={attendance}
                onLogAttendance={handleLogAttendance}
                closedDates={closedDates}
                onToggleClosedDate={handleToggleClosedDate}
                userRole={userRole}
                teachers={teachers}
              />
            )}

            {activeTab === "salaries" && (
              <SalaryManager 
                salaries={salaries}
                teachers={teachers}
                onCreateSalary={handleCreateSalary}
                onUpdateSalary={handleUpdateSalary}
                onDeleteSalary={handleDeleteSalary}
                onCreateTeacher={handleCreateTeacher}
                onUpdateTeacher={handleUpdateTeacher}
                onDeleteTeacher={handleDeleteTeacher}
              />
            )}
          </div>
        )}
      </main>

      {/* ================= STUDENT ADMISSION & REGISTRY EDIT MODAL ================= */}
      {showStudentModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 overflow-y-auto no-print" id="student-modal-overlay">
          <div className="bg-white rounded-2xl max-w-2xl w-full border border-zinc-200 shadow-2xl p-6 relative my-10 flex flex-col gap-5" id="student-modal">
            
            {/* Header */}
            <div className="flex items-center justify-between border-b border-zinc-100 pb-3" id="modal-hdr">
              <div>
                <h3 className="font-sans font-extrabold text-zinc-950 text-lg uppercase tracking-wide">
                  {editingStudent ? "Edit Student Admission Card" : "New Classroom Admission setup"}
                </h3>
                <p className="text-xs text-zinc-450 mt-0.5">Register names, assign default scheduling slot, and log entry grades details.</p>
              </div>
              <button 
                id="btn-close-modal"
                onClick={() => setShowStudentModal(false)}
                className="text-zinc-400 hover:text-zinc-650 text-sm font-semibold p-1 px-2 border rounded border-zinc-150 transition"
              >
                ✕
              </button>
            </div>

            {/* Modal Form body */}
            <form onSubmit={handleStudentFormSubmit} className="space-y-4 text-xs font-semibold" id="student-admission-form">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                
                {/* Name */}
                <div>
                  <label className="block text-zinc-700 mb-1">Full Student Name</label>
                  <input
                    id="form-st-name"
                    type="text"
                    required
                    placeholder="e.g. Aman Kumar"
                    value={stName}
                    onChange={(e) => setStName(e.target.value)}
                    className="w-full bg-zinc-50 border border-zinc-200 rounded-lg p-2 font-medium focus:bg-white focus:outline-none focus:ring-1 focus:ring-indigo-500"
                  />
                </div>

                {/* Father's Name */}
                <div>
                  <label className="block text-zinc-700 mb-1">Father's Name (Guardian)</label>
                  <input
                    id="form-st-father"
                    type="text"
                    required
                    placeholder="e.g. Shri Sanjay Kumar"
                    value={stFatherName}
                    onChange={(e) => setStFatherName(e.target.value)}
                    className="w-full bg-zinc-50 border border-zinc-200 rounded-lg p-2 font-medium focus:bg-white focus:outline-none focus:ring-1 focus:ring-indigo-500"
                  />
                </div>

                {/* Contact Phone */}
                <div>
                  <label className="block text-zinc-700 mb-1">10-Digit Mobile Contact</label>
                  <input
                    id="form-st-phone"
                    type="tel"
                    required
                    pattern="[0-9]{10}"
                    placeholder="e.g. 9812345670"
                    value={stPhone}
                    onChange={(e) => setStPhone(e.target.value)}
                    className="w-full bg-zinc-50 border border-zinc-200 rounded-lg p-2 font-medium focus:bg-white focus:outline-none focus:ring-1 focus:ring-indigo-500"
                  />
                </div>

                {/* Email address */}
                <div>
                  <label className="block text-zinc-700 mb-1">Email Coordinates (Optional)</label>
                  <input
                    id="form-st-email"
                    type="email"
                    placeholder="e.g. name@example.com"
                    value={stEmail}
                    onChange={(e) => setStEmail(e.target.value)}
                    className="w-full bg-zinc-50 border border-zinc-200 rounded-lg p-2 font-medium focus:bg-white focus:outline-none focus:ring-1 focus:ring-indigo-500"
                  />
                </div>

                {/* Course Stream selection */}
                <div>
                  <label className="block text-zinc-700 mb-1">Enrolled Course Stream</label>
                  <select
                    id="form-st-course"
                    required
                    value={stCourseId}
                    onChange={(e) => setStCourseId(e.target.value)}
                    className="w-full bg-zinc-50 border border-zinc-200 rounded-lg p-2 text-zinc-800 font-medium focus:outline-none focus:ring-1 focus:ring-indigo-500"
                  >
                    <option value="">-- Choose course stream --</option>
                    {courses.map(c => (
                      <option key={c.id} value={c.id}>{c.code} | {c.name}</option>
                    ))}
                  </select>
                </div>

                {/* Schedule batch selection */}
                <div>
                  <label className="block text-zinc-700 mb-1">Default Classroom Schedule slot</label>
                  <select
                    id="form-st-batch"
                    required
                    value={stBatchId}
                    onChange={(e) => setStBatchId(e.target.value)}
                    className="w-full bg-zinc-50 border border-zinc-200 rounded-lg p-2 text-zinc-800 font-medium focus:outline-none"
                  >
                    <option value="">-- Choose batch slot --</option>
                    {batches.map(b => (
                      <option key={b.id} value={b.id}>{b.name} ({b.timeSlot})</option>
                    ))}
                  </select>
                </div>

                {/* Registration status */}
                <div className="sm:col-span-2">
                  <label className="block text-zinc-700 mb-1">Enrolment Roster Status</label>
                  <select
                    id="form-st-status"
                    required
                    value={stStatus}
                    onChange={(e: any) => setStStatus(e.target.value)}
                    className="w-full bg-zinc-50 border border-zinc-200 rounded-lg p-2 text-zinc-800 font-medium focus:outline-none focus:ring-1 focus:ring-indigo-500"
                  >
                    <option value="Active">Active Student</option>
                    <option value="Completed">Graduated / Completed</option>
                    <option value="Dropped">Dropped Out</option>
                  </select>
                </div>

              </div>

              {/* Actions Footer */}
              <div className="flex gap-2 justify-end border-t border-zinc-100 pt-4" id="modal-foot">
                <button
                  id="btn-modal-cancel"
                  type="button"
                  onClick={() => setShowStudentModal(false)}
                  className="bg-zinc-50 hover:bg-zinc-100 text-zinc-700 px-4 py-2 font-bold rounded-lg border border-zinc-205 transition"
                >
                  Cancel
                </button>
                <button
                  id="btn-modal-save"
                  type="submit"
                  className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold px-4 py-2 rounded-lg transition shadow flex items-center gap-1 cursor-pointer"
                >
                  Confirm Card
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

    </div>
  );
}
