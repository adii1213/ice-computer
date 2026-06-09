import React, { useState } from "react";
import { api } from "../api";
import { 
  Users, 
  BookOpen, 
  Calendar, 
  IndianRupee, 
  TrendingUp, 
  PlusCircle, 
  Clock,
  Layers,
  Sparkles,
  ArrowRight,
  Trophy,
  Check,
  CheckSquare,
  Square,
  Plus,
  Trash2,
  Award,
  Activity,
  Printer,
  ChevronDown,
  Phone,
  Mail,
  GraduationCap,
  ShieldAlert,
  Search,
  QrCode,
  Camera,
  Maximize,
  Volume2,
  RefreshCw,
  Bell
} from "lucide-react";
import { DashboardStats, Course, Batch, Student, FeeReceipt } from "../types";

interface DashboardProps {
  stats: DashboardStats;
  students: Student[];
  courses: Course[];
  batches: Batch[];
  receipts: FeeReceipt[];
  onNavigate: (tab: string) => void;
  onQuickAdmission: () => void;
  userRole?: 'admin' | 'student';
}

interface AdminTask {
  id: number;
  text: string;
  completed: boolean;
}

export default function Dashboard({ 
  stats, 
  students, 
  courses, 
  batches, 
  receipts, 
  onNavigate,
  onQuickAdmission,
  userRole = 'admin'
}: DashboardProps) {
  
  // Selected student for Student Self-Service Portal View
  const [selectedStudentId, setSelectedStudentId] = useState<string>(students[0]?.id || "");
  const [showCertificatePrintMode, setShowCertificatePrintMode] = useState<boolean>(false);

  // Student Self-Attendance mobile simulator states
  const [scannerOpened, setScannerOpened] = useState<boolean>(false);
  const [scanLoading, setScanLoading] = useState<boolean>(false);
  const [scanDone, setScanDone] = useState<boolean>(false);
  const [scanError, setScanError] = useState<string>("");
  const [isCheckinLocal, setIsCheckinLocal] = useState<boolean>(false);

  // Fallback update if active student list changed dynamically
  React.useEffect(() => {
    if (students.length > 0 && !selectedStudentId) {
      setSelectedStudentId(students[0].id);
    }
  }, [students, selectedStudentId]);

  // Tasks Checklist for Admin Reminders (Interactive Quick Desk)
  const [tasks, setTasks] = useState<AdminTask[]>([
    { id: 1, text: "Audit back-office laboratory computers and software", completed: true },
    { id: 2, text: "Verify GST invoice entries on Accounts Ledger", completed: false },
    { id: 3, text: "Confirm ADCA morning alpha slot student attendances", completed: false },
    { id: 4, text: "Print newly issued fee receipts for active students", completed: true },
    { id: 5, text: "Prepare syllabus review questionnaire with instructional team", completed: false }
  ]);
  const [newTaskText, setNewTaskText] = useState("");

  const handleToggleTask = (id: number) => {
    setTasks(prev => prev.map(t => t.id === id ? { ...t, completed: !t.completed } : t));
  };

  const handleAddTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTaskText.trim()) return;
    setTasks(prev => [...prev, { id: Date.now(), text: newTaskText.trim(), completed: false }]);
    setNewTaskText("");
  };

  const handleDeleteTask = (id: number) => {
    setTasks(prev => prev.filter(t => t.id !== id));
  };

  // Calculate top active batches
  const batchCounts = students.reduce((acc: Record<string, number>, s) => {
    if (s.status === 'Active') {
      acc[s.batchId] = (acc[s.batchId] || 0) + 1;
    }
    return acc;
  }, {});

  const recentReceipts = [...receipts]
    .sort((a, b) => new Date(b.paymentDate).getTime() - new Date(a.paymentDate).getTime())
    .slice(0, 5);

  const activeByCourse = students.reduce((acc: Record<string, number>, s) => {
    if (s.status === 'Active') {
      acc[s.courseId] = (acc[s.courseId] || 0) + 1;
    }
    return acc;
  }, {});

  // Identify top students based on grades out of 300
  const gradedStudents = [...students]
    .filter(s => s.grades && ((s.grades.theory || 0) + (s.grades.practical || 0) + (s.grades.viva || 0)) > 0)
    .map(s => {
      const theory = s.grades?.theory || 0;
      const practical = s.grades?.practical || 0;
      const viva = s.grades?.viva || 0;
      const total = theory + practical + viva;
      const avgPercentage = Math.round((total / 300) * 100);
      const course = courses.find(c => c.id === s.courseId);
      return {
        student: s,
        avgPercentage,
        courseCode: course ? course.code : "N/A"
      };
    })
    .sort((a, b) => b.avgPercentage - a.avgPercentage)
    .slice(0, 4);

  // Switch to conditionally show or hide Honors Board & Reminders Checklist as requested by the user
  const showHonorsAndTasks = true;

  // ================= STUDENT WORKSPACE MODE =================
  if (userRole === "student") {
    const curStudent = students.find(s => s.id === selectedStudentId) || students[0] || null;
    const curCourse = curStudent ? courses.find(c => c.id === curStudent.courseId) : null;
    const curBatch = curStudent ? batches.find(b => b.id === curStudent.batchId) : null;
    
    const curReceipts = curStudent ? receipts.filter(r => r.studentId === curStudent.id) : [];
    const totalPaid = curReceipts.reduce((sum, r) => sum + r.amountPaid, 0);
    const totalFees = curCourse ? curCourse.totalFees : 0;
    const balanceDue = Math.max(0, totalFees - totalPaid);
    
    // Grades computation
    const theoryMark = curStudent?.grades?.theory || 0;
    const practicalMark = curStudent?.grades?.practical || 0;
    const vivaMark = curStudent?.grades?.viva || 0;
    const totalMarksScore = theoryMark + practicalMark + vivaMark;
    const gradePercentage = Math.round((totalMarksScore / 300) * 100);
    
    // Evaluate literal Grade level
    let letterGrade = "N/A";
    let gradeColor = "text-zinc-400";
    if (theoryMark || practicalMark || vivaMark) {
      if (gradePercentage >= 90) { letterGrade = "S-Class (Outstanding)"; gradeColor = "text-amber-500"; }
      else if (gradePercentage >= 80) { letterGrade = "A (Excellent)"; gradeColor = "text-emerald-500"; }
      else if (gradePercentage >= 70) { letterGrade = "B (Very Good)"; gradeColor = "text-indigo-500"; }
      else if (gradePercentage >= 60) { letterGrade = "C (Good)"; gradeColor = "text-blue-500"; }
      else if (gradePercentage >= 50) { letterGrade = "D (Satisfactory)"; gradeColor = "text-zinc-600"; }
      else { letterGrade = "F (Re-appear Required)"; gradeColor = "text-rose-500"; }
    }

    return (
      <div className="space-y-8 animate-fade-in" id="student-portal-container">
        
        {/* Portal Header */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6 border-b border-zinc-150 pb-6" id="student-portal-hdr">
          <div>
            <span className="text-xs uppercase tracking-widest font-black text-indigo-650 px-2.5 py-1 bg-indigo-50 rounded-full border border-indigo-100">
              🎓 Student Digital Dashboard
            </span>
            <h1 className="text-4xl font-display font-black tracking-tight text-zinc-950 mt-3">
              Trainee Self-Service Portal
            </h1>
            <p className="text-sm text-zinc-550 mt-1">
              Select your academic profile below to look up registered credentials, view real-time grade cards, and monitor ledger invoices.
            </p>
          </div>
          
          <div className="flex items-center gap-3 bg-zinc-100 p-1.5 rounded-2xl border border-zinc-200 shadow-3xs" id="quick-profile-picker">
            <span className="text-xs font-bold text-zinc-500 pl-2">Select Active Profile: </span>
            <select
              id="student-view-profile-select"
              value={selectedStudentId}
              onChange={(e) => setSelectedStudentId(e.target.value)}
              className="bg-white text-xs font-bold text-zinc-900 border border-zinc-200.5 rounded-xl px-3 py-2 cursor-pointer focus:outline-none focus:ring-1 focus:ring-indigo-500"
            >
              {students.map(st => (
                <option key={st.id} value={st.id}>
                  {st.name} ({st.rollNo})
                </option>
              ))}
            </select>
          </div>
        </div>

        {!curStudent ? (
          <div className="text-center py-20 bg-white border border-dashed border-zinc-200 rounded-3xl p-8" id="empty-student-state">
            <GraduationCap className="h-12 w-12 text-zinc-300 mx-auto mb-4" />
            <h4 className="font-bold text-zinc-800 text-lg">No active trainees inside registry</h4>
            <p className="text-zinc-500 text-xs mt-1.5 max-w-sm mx-auto">
              Please switch context to 🔑 Admin using the selector at the bottom left, then register a student inside the Students Registry to test.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8" id="student-main-content">
            
            {/* Left Col: Digital Identity Badge */}
            <div className="lg:col-span-1 space-y-6" id="student-identity-col">
              <div className="bg-gradient-to-br from-zinc-50 to-white border-2 border-zinc-900/10 rounded-3xl p-6 shadow-md relative overflow-hidden" id="student-[id-pad]">
                {/* Visual Accent */}
                <div className="absolute top-0 left-0 right-0 h-2.5 bg-gradient-to-r from-emerald-400 via-teal-500 to-indigo-600"></div>
                
                <div className="flex justify-between items-start mt-4">
                  <div className="bg-zinc-950 text-white px-2.5 py-1 rounded-md text-[10px] font-mono tracking-widest font-bold">
                    ICE COHORT
                  </div>
                  <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-105 text-emerald-800 border border-emerald-200">
                    Active Student
                  </span>
                </div>

                <div className="mt-8 text-center" id="avatar-element-container">
                  <div className="h-20 w-20 rounded-full mx-auto bg-gradient-to-tr from-zinc-950 to-zinc-700 p-0.5 shadow-md">
                    <div className="h-full w-full rounded-full bg-white flex items-center justify-center font-display font-black text-2xl text-zinc-950">
                      {curStudent.name.slice(0, 2).toUpperCase()}
                    </div>
                  </div>
                  
                  <h3 className="font-display font-black text-xl text-zinc-950 mt-4 leading-tight">{curStudent.name}</h3>
                  <p className="text-[11px] font-mono text-zinc-500 mt-1 font-bold tracking-widest uppercase">{curStudent.rollNo}</p>
                </div>

                <div className="mt-8 border-t border-zinc-150 pt-6 space-y-4 text-xs font-semibold" id="badge-credentials-grid">
                  <div className="flex justify-between">
                    <span className="text-zinc-400 text-[11px]">Enrolled Course:</span>
                    <span className="text-zinc-900 font-extrabold max-w-[150px] truncate block text-right">
                      {curCourse ? curCourse.name : "N/A"}
                    </span>
                  </div>
                  
                  <div className="flex justify-between">
                    <span className="text-zinc-400 text-[11px]">Stream Code:</span>
                    <span className="text-zinc-900 font-mono font-bold bg-zinc-100 px-2 py-0.5 rounded text-[10px] uppercase">
                      {curCourse ? curCourse.code : "N/A"}
                    </span>
                  </div>
                  
                  <div className="flex justify-between">
                    <span className="text-zinc-400 text-[11px]">Batch Slot:</span>
                    <span className="text-zinc-900 font-bold max-w-[160px] truncate block text-right">
                      {curBatch ? curBatch.name : "N/A"}
                    </span>
                  </div>

                  <div className="flex justify-between">
                    <span className="text-zinc-400 text-[11px]">Allocated Seat:</span>
                    <span className="text-zinc-950 font-bold font-mono">
                      {curStudent.pcNumber ? `#Term-${curStudent.pcNumber}` : "Not Assigned"}
                    </span>
                  </div>

                  <div className="flex justify-between">
                    <span className="text-zinc-400 text-[11px]">Phone Coordinate:</span>
                    <span className="text-zinc-900 font-mono text-[11px]">{curStudent.phone}</span>
                  </div>

                  {curStudent.email && (
                    <div className="flex justify-between">
                      <span className="text-zinc-400 text-[11px]">Guardian Email:</span>
                      <span className="text-zinc-800 text-[11px] truncate max-w-[140px] font-medium">{curStudent.email}</span>
                    </div>
                  )}

                  <div className="flex justify-between">
                    <span className="text-zinc-400 text-[11px]">Admission Date:</span>
                    <span className="text-zinc-900 font-mono text-[11px]">{curStudent.admissionDate}</span>
                  </div>
                </div>

                {/* Micro barcode watermark for high aesthetic value */}
                <div className="mt-8 pt-4 border-t border-zinc-150 flex items-center justify-center opacity-40">
                  <div className="font-mono text-[8px] text-zinc-400 tracking-wider">
                    ||||||| | ||||| | || ||||| | ||||| | ||
                  </div>
                </div>
              </div>

              {/* ===== 📲 MOBILE ATTENDANCE SCANNER TOOLKIT (BENTO CARD #1.5) ===== */}
              <div className="bg-white border border-zinc-150 rounded-3xl p-5 shadow-xs relative overflow-hidden" id="student-qr-checkpoint">
                <div className="flex items-center justify-between mb-3.5 pb-2.5 border-b border-zinc-100">
                  <div className="text-left">
                    <span className="text-[9px] text-indigo-650 font-extrabold uppercase tracking-widest block">
                      📲 Portal Beacon check-in
                    </span>
                    <h4 className="font-display font-black text-zinc-950 text-sm mt-0.5">Mobile Self-Attendance</h4>
                  </div>
                  <span className={`h-2.5 w-2.5 rounded-full ${isCheckinLocal ? 'bg-emerald-500 animate-pulse' : 'bg-rose-500'}`} title={isCheckinLocal ? "Checked in for today" : "Not checked in yet"}></span>
                </div>

                {!scannerOpened ? (
                  <div className="text-center py-4 space-y-3" id="qr-sc-closed">
                    <div className="h-16 w-16 mx-auto rounded-full bg-zinc-50 border border-zinc-150 flex items-center justify-center text-zinc-400">
                      <QrCode className="h-8 w-8 text-indigo-600 animate-pulse" />
                    </div>
                    
                    <div className="text-center">
                      <p className="text-xs font-bold text-zinc-800">Scan Classroom QR Poster</p>
                      <p className="text-[10px] text-zinc-450 mt-1 max-w-[210px] mx-auto leading-relaxed">
                        Mark today's computer laboratory system log instantly using your simulated telephone camera scanner.
                      </p>
                    </div>

                    <button
                      type="button"
                      id="btn-open-attendance-scanner"
                      onClick={() => {
                        setScannerOpened(true);
                        setScanDone(false);
                        setScanError("");
                      }}
                      className="w-full bg-indigo-600 hover:bg-indigo-700 active:scale-98 text-white text-xs font-bold py-2.5 rounded-xl transition flex items-center justify-center gap-2 cursor-pointer shadow-3xs"
                    >
                      <Camera className="h-4 w-4" />
                      Open Camera Scanner
                    </button>
                  </div>
                ) : (
                  <div className="space-y-3" id="qr-sc-viewport">
                    
                    {!scanDone ? (
                      <div className="bg-zinc-950 rounded-2xl p-4 border border-zinc-800 text-center relative overflow-hidden h-52 flex flex-col items-center justify-center text-white" id="scanner-emulator-canvas">
                        {/* Interactive grid line decorations */}
                        <div className="absolute inset-0 bg-[linear-gradient(to_right,#111_1px,transparent_1px),linear-gradient(to_bottom,#111_1px,transparent_1px)] bg-[size:16px_16px] opacity-35"></div>

                        {/* Scanner Laser scanning line */}
                        {!scanLoading && (
                          <div className="absolute left-4 right-4 h-0.5 bg-indigo-400 shadow-lg shadow-indigo-500/80 animate-scan-laser z-10"></div>
                        )}

                        {/* Focus corner brackets */}
                        <div className="absolute top-4 left-4 w-4 h-4 border-t-2 border-l-2 border-indigo-500"></div>
                        <div className="absolute top-4 right-4 w-4 h-4 border-t-2 border-r-2 border-indigo-500"></div>
                        <div className="absolute bottom-4 left-4 w-4 h-4 border-b-2 border-l-2 border-indigo-500"></div>
                        <div className="absolute bottom-4 right-4 w-4 h-4 border-b-2 border-r-2 border-indigo-500"></div>

                        {scanLoading ? (
                          <div className="space-y-3 z-20 flex flex-col items-center" id="scloading">
                            <RefreshCw className="h-8 w-8 text-indigo-400 animate-spin" />
                            <p className="text-[10px] font-mono tracking-widest text-indigo-350 uppercase font-bold animate-pulse">
                              DIGITALIZE DECRYPT...
                            </p>
                          </div>
                        ) : (
                          <div className="space-y-4 z-20 flex flex-col items-center" id="scready">
                            <div className="h-12 w-12 border-2 border-dashed border-zinc-700 rounded-lg flex items-center justify-center">
                              <Camera className="h-6 w-6 text-zinc-550 animate-bounce" />
                            </div>
                            
                            <div className="text-center bg-zinc-900/60 p-2 rounded-lg border border-zinc-800/40">
                              <p className="text-[10px] font-black text-indigo-400 tracking-wider">CAMERA VIEWFINDER ACTIVE</p>
                              <p className="text-[9px] text-zinc-450 mt-0.5">Align Phone Screen with Classroom Poster</p>
                            </div>

                            <button
                              type="button"
                              id="btn-execute-simulation-scan"
                              onClick={async () => {
                                setScanLoading(true);
                                setScanError("");
                                
                                // Synthesize realistic beep sound via HTML5 browser Web Audio API oscillator
                                const playBeepSound = () => {
                                  try {
                                    const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
                                    if (AudioCtx) {
                                      const ctx = new AudioCtx();
                                      const osc = ctx.createOscillator();
                                      const gainNode = ctx.createGain();
                                      osc.connect(gainNode);
                                      gainNode.connect(ctx.destination);
                                      osc.type = "sine";
                                      osc.frequency.setValueAtTime(1150, ctx.currentTime);
                                      gainNode.gain.setValueAtTime(0.2, ctx.currentTime);
                                      osc.start();
                                      setTimeout(() => {
                                        osc.stop();
                                        ctx.close();
                                      }, 130);
                                    }
                                  } catch (e) {
                                    console.log("Audio feedback suppressed:", e);
                                  }
                                };

                                setTimeout(async () => {
                                  try {
                                    playBeepSound();
                                    
                                    // Submit self-attendance present logging to backend
                                    await api.logSingleAttendance({
                                      date: new Date().toISOString().split("T")[0],
                                      studentId: curStudent.id,
                                      status: 'Present',
                                      remarks: 'QR Self-Attendance Check-In'
                                    });

                                    setScanDone(true);
                                    setIsCheckinLocal(true);
                                  } catch (err: any) {
                                    setScanError(err.message || "Decoding failure.");
                                  } finally {
                                    setScanLoading(false);
                                  }
                                }, 1500);
                              }}
                              className="bg-emerald-600 hover:bg-emerald-700 text-white font-black text-[9px] tracking-wider uppercase px-4 py-1.5 rounded-md cursor-pointer transition flex items-center gap-1 hover:shadow-md active:scale-95"
                            >
                              Simulate Instant scan
                              <ArrowRight className="h-3 w-3" />
                            </button>
                          </div>
                        )}
                      </div>
                    ) : (
                      <div className="bg-emerald-50 border border-emerald-100 rounded-2xl p-4 text-center space-y-3" id="scan-receipt">
                        <div className="h-10 w-10 mx-auto rounded-full bg-emerald-500 text-white flex items-center justify-center shrink-0">
                          <Check className="h-6 w-6" />
                        </div>

                        <div className="text-center">
                          <h5 className="text-xs font-black text-emerald-850">Terminal Log Confirmed</h5>
                          <p className="text-[10px] text-zinc-500 font-bold leading-relaxed mt-1">
                            Check-In processed. Seat assignment <strong>PC#{curStudent.pcNumber || "04"}</strong> holds active session.
                          </p>
                          <span className="text-[8px] font-mono text-zinc-400 uppercase mt-2.5 block tracking-wider font-extrabold pb-1">
                            IST TIME: {new Date().toLocaleTimeString()}
                          </span>
                        </div>
                      </div>
                    )}

                    {scanError && (
                      <div className="bg-rose-50 text-rose-800 text-[10px] rounded-lg p-2.5 border border-rose-100 font-bold text-center">
                        🛑 Error: {scanError}
                      </div>
                    )}

                    <div className="flex gap-2">
                      <button
                        type="button"
                        id="btn-close-scanner"
                        onClick={() => setScannerOpened(false)}
                        className="flex-1 bg-zinc-100 hover:bg-zinc-200 text-zinc-800 text-[10px] font-black uppercase py-2 rounded-lg cursor-pointer transition text-center"
                      >
                        Minimize
                      </button>
                      
                      {scanDone && (
                        <button
                          type="button"
                          id="btn-scan-again-toggle"
                          onClick={() => {
                            setScanDone(false);
                            setScannerOpened(true);
                          }}
                          className="flex-1 bg-indigo-50 hover:bg-indigo-100 text-indigo-750 text-[10px] font-black uppercase py-2 rounded-lg cursor-pointer transition text-center border border-indigo-150"
                        >
                          Scan Again
                        </button>
                      )}
                    </div>

                  </div>
                )}
              </div>

              {/* Enhanced Interactive Trainee Toolkit (Digital Terminal Details, Curriculum progress & Download Center) */}
              <div className="space-y-6" id="student-interactive-toolkit">
                
                {/* 1. Lab PC Hardware Node Specification and Live Desktop State */}
                <div className="bg-zinc-950 text-white rounded-2xl p-5 border border-zinc-800 shadow relative overflow-hidden" id="student-hw-status">
                  <div className="absolute top-0 right-0 p-3 bg-indigo-600/20 text-indigo-400 rounded-bl-xl text-[9px] font-mono font-bold uppercase tracking-wider">
                    ● ACTIVE STREAM
                  </div>
                  <span className="text-[9px] text-indigo-400 font-extrabold uppercase tracking-widest block mb-1">
                    💻 Hardware Workspace
                  </span>
                  <h4 className="font-display font-bold text-white text-sm mb-3">Allocated Terminal Spec</h4>
                  
                  <div className="space-y-2 text-[11px] font-mono text-zinc-300">
                    <div className="flex justify-between border-b border-zinc-800 pb-1.5">
                      <span className="text-zinc-500">System Unit ID:</span>
                      <span className="text-white font-bold">{curStudent.pcNumber ? `TERMINAL-BENCH-0${curStudent.pcNumber}` : "SEAT-DRAFT-04"}</span>
                    </div>
                    <div className="flex justify-between border-b border-zinc-800 pb-1.5">
                      <span className="text-zinc-500">IP Allocation:</span>
                      <span className="text-indigo-400">192.168.1.{100 + (Number(curStudent.pcNumber) || 12)}</span>
                    </div>
                    <div className="flex justify-between border-b border-zinc-805 pb-1.5">
                      <span className="text-zinc-500">Lab Configuration:</span>
                      <span className="text-zinc-200">Intel Core i5 • 8GB RAM • 256G SSD</span>
                    </div>
                    <div className="flex justify-between items-center text-[10px] text-emerald-400 font-bold bg-zinc-900 px-2.5 py-1 rounded-lg mt-2 font-sans">
                      <span>✓ LOCAL DEV SERVER READY</span>
                      <span className="font-mono text-[9px]">Vite Node v18.4</span>
                    </div>
                  </div>
                </div>

                {/* 2. Interactive Curricular Stream Checklist */}
                <div className="bg-white border border-zinc-150 rounded-2xl p-5 shadow-3xs" id="student-syllabus-tracker">
                  <span className="text-[9px] text-indigo-650 font-extrabold uppercase tracking-widest block mb-1">
                    📖 Curriculum Stream Index
                  </span>
                  <h4 className="font-display font-bold text-zinc-950 text-sm mb-3">Enrolled Course Syllabus Coverage</h4>
                  
                  {curCourse && curCourse.subjects ? (
                    <div className="space-y-2">
                      {curCourse.subjects.map((subject, idx) => {
                        const subName = subject.trim ? subject.trim() : subject;
                        // Mock structured states for beautiful educational content
                        const isDone = idx % 3 === 0;
                        const isInProgress = idx % 3 === 1;
                        
                        return (
                          <div key={idx} className="flex items-center justify-between p-2 rounded-lg border border-zinc-100 bg-zinc-50/50 text-xs">
                            <span className="font-bold text-zinc-850 truncate max-w-[155px]">{subName}</span>
                            {isDone ? (
                              <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-100 py-0.5 px-2 rounded-md shrink-0">
                                Completed
                              </span>
                            ) : isInProgress ? (
                              <span className="text-[10px] font-bold text-amber-700 bg-amber-50 border border-amber-100 py-0.5 px-2 rounded-md shrink-0 animate-pulse">
                                In Lab Study
                              </span>
                            ) : (
                              <span className="text-[10px] font-bold text-zinc-500 bg-zinc-100 border border-zinc-200 py-0.5 px-2 rounded-md shrink-0">
                                Upcoming
                              </span>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    <p className="text-zinc-550 text-[11px] font-medium italic">Standard computer operation matrices and ledger fundamentals.</p>
                  )}
                </div>

                {/* 3. Reference Material Self-Service Downloads Center with Dynamic Toast feedback */}
                <div className="bg-white border border-zinc-150 rounded-2xl p-5 shadow-3xs" id="student-practice-downloads">
                  <span className="text-[9px] text-emerald-750 font-extrabold uppercase tracking-widest block mb-1">
                    💾 Study Resource Vault
                  </span>
                  <h4 className="font-display font-bold text-zinc-950 text-sm mb-3">Reference & Practice Manuals</h4>
                  
                  <div className="space-y-2 text-xs">
                    <button
                      onClick={() => alert(`SUCCESS: Initiated download for ICE_${curCourse?.code || 'DCA'}_Lab_Manual.pdf (Size: 4.5 MB)`)}
                      className="w-full text-left p-2.5 rounded-xl border border-zinc-200 hover:border-zinc-350 bg-white hover:bg-zinc-50 cursor-pointer transition flex items-center justify-between font-semibold"
                    >
                      <div>
                        <p className="text-zinc-850 font-bold">📚 Lab MCQ & Practical Solved Manual</p>
                        <p className="text-[9px] text-zinc-500 font-mono mt-0.5">SIZE: 4.5 MB • FORMAT: PDF</p>
                      </div>
                      <span className="text-indigo-600 hover:underline">Download</span>
                    </button>

                    <button
                      onClick={() => alert("SUCCESS: Initiated download for ICE_TallyPrime_Ledger_Shortcuts.pdf (Size: 2.1 MB)")}
                      className="w-full text-left p-2.5 rounded-xl border border-zinc-200 hover:border-zinc-350 bg-white hover:bg-zinc-50 cursor-pointer transition flex items-center justify-between font-semibold"
                    >
                      <div>
                        <p className="text-zinc-850 font-bold">🧾 Tally Prime & Account Shortcuts Sheet</p>
                        <p className="text-[9px] text-zinc-500 font-mono mt-0.5">SIZE: 2.1 MB • FORMAT: PDF</p>
                      </div>
                      <span className="text-indigo-600 hover:underline">Download</span>
                    </button>

                    <button
                      onClick={() => alert("SUCCESS: Initiated download for ICE_Theory_Final_Sample_Paper.docx (Size: 1.2 MB)")}
                      className="w-full text-left p-2.5 rounded-xl border border-zinc-200 hover:border-zinc-350 bg-white hover:bg-zinc-50 cursor-pointer transition flex items-center justify-between font-semibold"
                    >
                      <div>
                        <p className="text-zinc-855 font-bold font-sans">📝 Final Theory Marks Exam Prep Draft</p>
                        <p className="text-[9px] text-zinc-500 font-mono mt-0.5">SIZE: 1.2 MB • FORMAT: DOCX</p>
                      </div>
                      <span className="text-indigo-600 hover:underline">Download</span>
                    </button>
                  </div>
                </div>

                {/* 4. Active Examination Calendar */}
                <div className="bg-indigo-50 border border-indigo-100 rounded-2xl p-5" id="student-notice-box">
                  <h4 className="text-xs font-black text-indigo-950 uppercase tracking-wide flex items-center gap-1.5">
                    <Sparkles className="h-4.5 w-4.5 text-indigo-500" />
                    Examination Log & Dates
                  </h4>
                  <p className="text-[11px] text-indigo-800 font-bold leading-relaxed mt-1.5">
                    • Semester 1 Practical Assessment: 22nd June, 2026<br/>
                    • Paper Mark verification request due: 30th June, 2026
                  </p>
                </div>

              </div>
            </div>

            {/* Right Col: Grades sheet Transcript & Bill installment status */}
            <div className="lg:col-span-2 space-y-6" id="student-grades-col">
              
              {/* Transcript Index */}
              <div className="bg-white border border-zinc-150 rounded-3xl p-6 shadow-xs relative" id="grades-transcript-card">
                <div className="flex justify-between items-start mb-6">
                  <div>
                    <h3 className="font-display font-black text-xl text-zinc-950">Academic Report Transcript</h3>
                    <p className="text-xs text-zinc-500 mt-0.5">Live index compiled from official instructor evaluation logbooks.</p>
                  </div>
                  
                  <button
                    onClick={() => {
                      setShowCertificatePrintMode(true);
                      setTimeout(() => {
                        window.print();
                        setShowCertificatePrintMode(false);
                      }, 250);
                    }}
                    className="inline-flex items-center gap-1.5 bg-white border border-zinc-200.5 hover:border-zinc-350 text-zinc-800 text-xs font-bold py-2 px-3.5 rounded-xl cursor-pointer shadow-3xs transition-all"
                  >
                    <Printer className="h-4 w-4 text-zinc-500" />
                    Print Certified Transcript
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-4 gap-6" id="grades-stats-block">
                  <div className="md:col-span-1 flex flex-col items-center justify-center bg-zinc-50 p-4 rounded-2xl border border-zinc-200/50">
                    <div className="h-20 w-20 rounded-full border-4 border-zinc-950 flex flex-col items-center justify-center bg-white shadow shadow-inner">
                      <span className="text-xl font-mono font-black text-zinc-900">{gradePercentage}%</span>
                      <span className="text-[8px] text-zinc-400 uppercase tracking-widest font-black">Score Index</span>
                    </div>
                    <span className="text-[10px] text-zinc-400 font-bold uppercase tracking-wider mt-3">Overall Performance</span>
                  </div>

                  <div className="md:col-span-3 space-y-3 font-semibold text-xs py-2" id="scores-progress-bars">
                    {/* Theory */}
                    <div>
                      <div className="flex justify-between mb-1">
                        <span className="text-zinc-700">Theory Marks (Written assessment)</span>
                        <span className="font-mono text-zinc-900 font-bold">{theoryMark} / 100</span>
                      </div>
                      <div className="w-full h-2 bg-zinc-100 rounded-full overflow-hidden">
                        <div className="bg-indigo-600 h-full rounded-full" style={{ width: `${Math.min(100, Math.max(0, theoryMark))}%` }}></div>
                      </div>
                    </div>
                    {/* Practical */}
                    <div>
                      <div className="flex justify-between mb-1">
                        <span className="text-zinc-700">Practical Assessment (Lab execution)</span>
                        <span className="font-mono text-zinc-900 font-bold">{practicalMark} / 100</span>
                      </div>
                      <div className="w-full h-2 bg-zinc-100 rounded-full overflow-hidden">
                        <div className="bg-emerald-500 h-full rounded-full" style={{ width: `${Math.min(100, Math.max(0, practicalMark))}%` }}></div>
                      </div>
                    </div>
                    {/* Oral Viva */}
                    <div>
                      <div className="flex justify-between mb-1">
                        <span className="text-zinc-700">Oral Viva / Project Viva Voce</span>
                        <span className="font-mono text-zinc-900 font-bold">{vivaMark} / 100</span>
                      </div>
                      <div className="w-full h-2 bg-zinc-100 rounded-full overflow-hidden">
                        <div className="bg-amber-500 h-full rounded-full" style={{ width: `${Math.min(100, Math.max(0, vivaMark))}%` }}></div>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="mt-6 pt-5 border-t border-zinc-100 grid grid-cols-1 md:grid-cols-2 gap-4 text-xs font-semibold" id="remarks-box">
                  <div className="bg-zinc-50 border border-zinc-200/50 p-4 rounded-xl">
                    <p className="text-[10px] text-zinc-400 uppercase tracking-wider font-extrabold mb-1">Assessed Letter Grade</p>
                    <p className={`text-base font-black ${gradeColor}`}>{letterGrade}</p>
                  </div>
                  
                  <div className="bg-zinc-50 border border-zinc-200/50 p-4 rounded-xl">
                    <p className="text-[10px] text-zinc-400 uppercase tracking-wider font-extrabold mb-1">Primary Remarks & Guidance</p>
                    <p className="text-zinc-700 leading-relaxed font-bold font-sans">
                      {curStudent?.grades?.remarks || "Examination records compiled. Regular attendance logged successfully."}
                    </p>
                  </div>
                </div>
              </div>

              {/* Financial Ledger Index */}
              <div className="bg-white border border-zinc-150 rounded-3xl p-6 shadow-xs" id="financial-ledger-card">
                <div className="flex justify-between items-start mb-6">
                  <div>
                    <h3 className="font-display font-black text-xl text-zinc-950">Tuition Installment Ledger</h3>
                    <p className="text-xs text-zinc-500 mt-0.5">Billed invoices, pending dues, and real-time transaction receipts.</p>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6" id="fin-stats">
                  <div className="bg-zinc-50 p-4 rounded-2xl border border-zinc-200/60 text-center font-bold text-xs">
                    <p className="text-zinc-450 uppercase tracking-wider font-extrabold text-[10px]">Total Course Fee</p>
                    <p className="text-xl text-zinc-950 tracking-tight mt-1">₹{totalFees.toLocaleString('en-IN')}</p>
                  </div>
                  <div className="bg-emerald-50 p-4 rounded-2xl border border-emerald-100 text-center font-bold text-xs text-emerald-950">
                    <p className="text-emerald-700 uppercase tracking-wider font-extrabold text-[10px]">Aggregate Amount Paid</p>
                    <p className="text-xl text-emerald-800 tracking-tight mt-1">₹{totalPaid.toLocaleString('en-IN')}</p>
                  </div>
                  <div className={`p-4 rounded-2xl border text-center font-bold text-xs ${balanceDue > 0 ? 'bg-red-50 border-red-105 text-red-900' : 'bg-zinc-50 border-zinc-200 text-zinc-500'}`}>
                    <p className="uppercase tracking-wider font-extrabold text-[10px]">Outstanding Balance</p>
                    <p className="text-xl tracking-tight mt-1">₹{balanceDue.toLocaleString('en-IN')}</p>
                  </div>
                </div>

                {/* Progress bar */}
                <div className="mb-6 bg-zinc-50 border border-zinc-200/50 p-4 rounded-xl font-semibold text-xs space-y-2">
                  <div className="flex justify-between text-zinc-700">
                    <span>Tuition Amortization Cleared</span>
                    <span>{totalPaid >= totalFees ? "100% Fully Cleared" : `${Math.round((totalPaid / (totalFees || 1)) * 100)}% Paid`}</span>
                  </div>
                  <div className="w-full h-3 bg-zinc-100 rounded-full overflow-hidden">
                    <div className="bg-emerald-600 h-full rounded-full" style={{ width: `${Math.min(100, Math.round((totalPaid / (totalFees || 1)) * 100))}%` }}></div>
                  </div>
                </div>

                {/* Receipts Feed list */}
                <h4 className="text-xs font-black text-zinc-950 uppercase tracking-wide mb-3 flex items-center gap-1.5">
                  <IndianRupee className="h-4.5 w-4.5 text-zinc-400" />
                  Billed Invoices Feed
                </h4>

                {curReceipts.length === 0 ? (
                  <div className="text-center py-6 bg-zinc-50/50 border border-dashed border-zinc-200 rounded-xl">
                    <p className="text-xs text-zinc-500 font-bold">No tuition receipts have been generated for this candidate roll.</p>
                  </div>
                ) : (
                  <div className="space-y-2" id="student-receipts-list animate-fade-in">
                    {curReceipts.map(rc => (
                      <div key={rc.id} className="bg-white border border-zinc-150 rounded-xl p-3.5 flex justify-between items-center text-xs font-semibold hover:bg-zinc-50/10 transition-all duration-150">
                        <div>
                          <p className="text-zinc-900 font-black">₹{rc.amountPaid.toLocaleString('en-IN')}</p>
                          <div className="flex items-center gap-2 mt-1 text-[10px] text-zinc-400 font-mono font-bold tracking-wider uppercase">
                            <span>Receipt ID: {rc.id.slice(0, 8)}</span>
                            <span>•</span>
                            <span>{rc.paymentDate}</span>
                          </div>
                        </div>
                        <span className="py-1 px-3 bg-indigo-50 text-indigo-700 font-bold border border-indigo-100 text-[10px] rounded-lg uppercase tracking-wider">
                          Installment Billed
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

            </div>

          </div>
        )}

        {/* Dynamic Mock Printable Certificate Markup overlay (Only when printed) */}
        {showCertificatePrintMode && curStudent && (
          <div className="hidden print:block fixed inset-0 bg-white text-black font-sans p-10 z-[9999]" id="printable-certificate-layer">
            <div className="border-8 border-double border-zinc-800 p-8 h-full flex flex-col justify-between" style={{ minHeight: '600px' }}>
              <div className="text-center space-y-6">
                <div className="space-y-1">
                  <h1 className="text-4xl font-extrabold tracking-wide uppercase">ICE Computer Chauri Chaura</h1>
                  <p className="text-[10px] font-bold tracking-widest text-zinc-550 uppercase">An ISO 9001:2015 Accredited IT Training Secretariat</p>
                </div>
                
                <h2 className="text-xl font-bold bg-zinc-100 inline-block px-6 py-1.5 border rounded-md uppercase tracking-widest mt-4">Statement of Marks</h2>
                
                <div className="grid grid-cols-2 gap-4 text-left text-xs font-bold pt-8">
                  <div>Trainee Candidate Name: <span className="font-extrabold uppercase text-sm underline">{curStudent.name}</span></div>
                  <div>Official Roll Index: <span className="font-mono underline">{curStudent.rollNo}</span></div>
                  <div>Guardian Father's Name: <span className="underline">Shri {curStudent.fatherName}</span></div>
                  <div>Registered Course Stream: <span className="underline">{curCourse ? curCourse.name : "N/A"}</span></div>
                </div>

                <table className="w-full mt-10 border-collapse border border-zinc-500 text-left text-xs">
                  <thead>
                    <tr className="bg-zinc-50 font-bold border-b border-zinc-500">
                      <th className="p-2 border-r border-zinc-500">Subject Stream Module</th>
                      <th className="p-2 border-r border-zinc-500 text-center">Standard Max Marks</th>
                      <th className="p-2 text-center">Marks Obtained Log</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr className="border-b border-zinc-500 font-semibold">
                      <td className="p-2 border-r border-zinc-500">Theory Marks (Written Examination)</td>
                      <td className="p-2 border-r border-zinc-500 text-center">100</td>
                      <td className="p-2 text-center font-mono font-bold">{theoryMark}</td>
                    </tr>
                    <tr className="border-b border-zinc-500 font-semibold">
                      <td className="p-2 border-r border-zinc-500">Practical Assessment (Lab Performance)</td>
                      <td className="p-2 border-r border-zinc-500 text-center">100</td>
                      <td className="p-2 text-center font-mono font-bold">{practicalMark}</td>
                    </tr>
                    <tr className="border-b border-zinc-500 font-semibold">
                      <td className="p-2 border-r border-zinc-500">Oral Viva / Project Assessment</td>
                      <td className="p-2 border-r border-zinc-500 text-center">100</td>
                      <td className="p-2 text-center font-mono font-bold">{vivaMark}</td>
                    </tr>
                    <tr className="font-bold bg-zinc-50">
                      <td className="p-2 border-r border-zinc-500 text-right uppercase tracking-wider">Compiled Accumulate Index</td>
                      <td className="p-2 border-r border-zinc-500 text-center">300 Max</td>
                      <td className="p-2 text-center font-mono text-base">{totalMarksScore} ({gradePercentage}%)</td>
                    </tr>
                  </tbody>
                </table>

                <div className="pt-6 text-left text-xs font-semibold">
                  <p className="text-[10px] text-zinc-500 uppercase tracking-wider">Instructors Review Remarks:</p>
                  <p className="mt-1 text-zinc-800 italic underline">"{curStudent?.grades?.remarks || "Candidate completed standardized IT training course with commendable proficiency logs."}"</p>
                </div>
              </div>

              <div className="flex justify-between items-end pt-12 text-xs font-bold font-mono">
                <div>
                  <p>Accredited Center Stamp</p>
                  <p className="text-[9px] text-zinc-450 mt-1">ICE ERP Synced Record Entry</p>
                </div>
                <div className="text-right">
                  <p className="underline">_______________________</p>
                  <p className="mt-1">Authorized Board Signatory</p>
                </div>
              </div>
            </div>
          </div>
        )}

      </div>
    );
  }

  // ================= ADMIN WORKSPACE MODE (ORIGINAL FULL PORTAL) =================
  return (
    <div className="space-y-8" id="ice-dashboard-root">
      
      {/* Premium Elegant Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6 border-b border-zinc-150 pb-6" id="dash-header">
        <div>
          <span className="text-xs uppercase tracking-widest font-bold text-indigo-650 px-2.5 py-1 bg-indigo-50 rounded-full">
            Academy Management System
          </span>
          <h1 className="text-4xl font-display font-black tracking-tight text-zinc-955 mt-3">
            Academy Overview
          </h1>
          <p className="text-sm text-zinc-550 mt-1">
            Real-time enrollment diagnostics, course schedules, dynamic registry matrices, and secure accounting ledger summaries.
          </p>
        </div>
        
        <div className="flex items-center gap-3">
          <button
            id="btn-goto-courses-top"
            onClick={() => onNavigate("courses")}
            className="inline-flex items-center gap-2 text-xs font-semibold border border-zinc-200 hover:border-zinc-305 rounded-xl px-4 py-3 transition-all bg-white text-zinc-700 shadow-xs hover:bg-zinc-50 cursor-pointer"
          >
            <BookOpen className="h-4 w-4 text-zinc-450" />
            View Courses
          </button>
          
          <button
            id="btn-quick-adm"
            onClick={onQuickAdmission}
            className="inline-flex items-center gap-2 text-xs font-bold bg-zinc-950 hover:bg-zinc-850 text-white rounded-xl px-5 py-3 shadow-md hover:shadow-lg transition-all cursor-pointer active:scale-98"
          >
            <PlusCircle className="h-4 w-4 text-emerald-400" />
            New Admission
          </button>
        </div>
      </div>

      {/* Premium Corporate Welcome & ERP Description - Height halved, compact flex-row structure to resolve blank space */}
      <div className="bg-gradient-to-br from-zinc-950 via-zinc-900 to-zinc-850 rounded-2xl py-5 px-6 md:py-6 md:px-8 text-white shadow-md relative overflow-hidden animate-fade-in" id="tip-banner">
        <div className="relative z-10 w-full flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-1.5 bg-indigo-500/15 text-indigo-300 border border-indigo-500/15 px-2.5 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider mb-2 animate-pulse">
              <Sparkles className="h-3 w-3 text-indigo-400" />
              Accredited Training ERP • Active Workspace
            </div>
            <h2 className="text-xl md:text-2xl font-display font-black leading-tight tracking-tight text-white mb-1">
              Quality Education & Secure Accounts Simplified
            </h2>
            <p className="text-zinc-300 text-xs leading-relaxed font-light">
              Welcome to the official ICE Computer Chauri Chaura ERP workspace. Effortlessly organize admissions registry rosters, customize core IT course curriculum frameworks, configure batch timings, allocate server terminals, and print verified receipts.
            </p>
          </div>
          
          <div className="shrink-0">
            <button 
              id="btn-goto-students"
              onClick={() => onNavigate("students")}
              className="bg-white hover:bg-zinc-100 text-zinc-950 font-bold text-xs py-2 px-4 rounded-lg transition duration-150 flex items-center gap-1.5 cursor-pointer active:scale-98 shadow-sm"
            >
              Manage Roster
              <ArrowRight className="h-3 w-3 text-zinc-955" />
            </button>
          </div>
        </div>
        
        {/* Decentered modern glowing bubble decoration */}
        <div className="absolute right-0 top-0 h-64 w-64 rounded-full bg-indigo-600/10 blur-3xl"></div>
        <div className="absolute -right-20 -bottom-20 h-80 w-80 rounded-full bg-emerald-500/10 blur-3xl"></div>
      </div>

      {/* Premium Bento Grid Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6" id="stats-grid">
        {/* Stat 1: Total Students */}
        <div className="premium-card p-6 bg-white border border-zinc-150 rounded-2xl shadow-xs hover:border-indigo-200 transition-all duration-200" id="stat-students">
          <div className="flex items-center justify-between">
            <span className="text-xs uppercase tracking-wider font-bold text-zinc-450">Trainees Registry</span>
            <div className="bg-indigo-50 text-indigo-700 p-2.5 rounded-xl">
              <Users className="h-5 w-5" />
            </div>
          </div>
          <div className="mt-5">
            <h3 className="text-3xl font-display font-black text-zinc-950">{stats.totalStudents}</h3>
            <div className="flex items-center gap-2 mt-2">
              <span className="text-[10px] font-bold text-indigo-700 bg-indigo-50 px-2 py-0.5 rounded">
                {stats.activeStudents} Active
              </span>
              <span className="text-[11px] text-zinc-500 font-medium">Currently building skills</span>
            </div>
          </div>
        </div>

        {/* Stat 2: Active Batches */}
        <div className="premium-card p-6 bg-white border border-zinc-150 rounded-2xl shadow-xs hover:border-amber-200 transition-all duration-200" id="stat-batches">
          <div className="flex items-center justify-between">
            <span className="text-xs uppercase tracking-wider font-bold text-zinc-450">Classroom Slots</span>
            <div className="bg-amber-50 text-amber-700 p-2.5 rounded-xl">
              <Calendar className="h-5 w-5" />
            </div>
          </div>
          <div className="mt-5">
            <h3 className="text-3xl font-display font-black text-zinc-955">{stats.totalBatches}</h3>
            <div className="flex items-center gap-2 mt-2 text-xs text-zinc-500 font-medium">
              <Clock className="h-3.5 w-3.5 text-zinc-400 shrink-0" />
              <span className="truncate pr-1">{batches.length > 0 ? batches[0].name : "No schedules info"}</span>
            </div>
          </div>
        </div>

        {/* Stat 3: Total Income Collection */}
        <div className="premium-card p-6 bg-white border border-zinc-150 rounded-2xl shadow-xs hover:border-emerald-200 transition-all duration-200" id="stat-revenue">
          <div className="flex items-center justify-between">
            <span className="text-xs uppercase tracking-wider font-bold text-zinc-450">Fees Collection</span>
            <div className="bg-emerald-50 text-emerald-700 p-2.5 rounded-xl">
              <IndianRupee className="h-5 w-5" />
            </div>
          </div>
          <div className="mt-5">
            <h3 className="text-3xl font-display font-black text-zinc-955 font-mono">
              ₹{stats.totalRevenue.toLocaleString("en-IN")}
            </h3>
            <div className="flex items-center justify-between mt-2.5 pt-2.5 border-t border-zinc-100 font-semibold text-[10px]">
              <div className="flex items-center gap-1 text-zinc-550">
                <TrendingUp className="h-3 w-3 text-emerald-600" />
                <span>Secure accounts inflow</span>
              </div>
              <button
                type="button"
                onClick={() => onNavigate("fees")}
                className="text-indigo-650 hover:text-indigo-850 transition-all flex items-center gap-1 font-bold cursor-pointer"
              >
                View P&L / लाभ-हानि रिपोर्ट →
              </button>
            </div>
          </div>
        </div>

        {/* Stat 4: Accredited Courses */}
        <div className="premium-card p-6 bg-white border border-zinc-150 rounded-2xl shadow-xs hover:border-rose-200 transition-all duration-200" id="stat-courses-metric">
          <div className="flex items-center justify-between">
            <span className="text-xs uppercase tracking-wider font-bold text-zinc-450">Courses Catalog</span>
            <div className="bg-rose-50 text-rose-700 p-2.5 rounded-xl">
              <Layers className="h-5 w-5" />
            </div>
          </div>
          <div className="mt-5">
            <h3 className="text-3xl font-display font-black text-zinc-955">{stats.totalCourses}</h3>
            <div className="flex items-center gap-1.5 mt-2 text-[11px] text-zinc-555 font-medium">
              <span className="h-1.5 w-1.5 rounded-full bg-rose-550 mr-1 animate-pulse" />
              <span>Registered syllabus scopes</span>
            </div>
          </div>
        </div>
      </div>

      {/* Main split sections */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8" id="dashboard-details">
        {/* Left Side: Course stats */}
        <div className="space-y-8" id="dash-left-col">
          
          {/* Courses Distribution Analytics */}
          <div className="bg-white border border-zinc-150 rounded-2xl p-6 shadow-xs" id="courses-distribution">
            <h3 className="font-display font-bold text-zinc-955 text-xl mb-6 flex items-center gap-2.5">
              <BookOpen className="h-5 w-5 text-indigo-600" />
              Course Enrollment Distribution
            </h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {courses.map(course => {
                const count = activeByCourse[course.id] || 0;
                const totalStudentsInCourse = students.filter(s => s.courseId === course.id).length;
                const percentage = students.length > 0 ? (totalStudentsInCourse / students.length) * 100 : 0;
                
                return (
                  <div key={course.id} className="p-4 rounded-xl border border-zinc-100 bg-zinc-50/50 hover:bg-zinc-50 space-y-2.5 transition duration-150">
                    <div className="flex items-center justify-between text-sm">
                      <div className="font-bold text-zinc-900 truncate max-w-[200px]" title={course.name}>
                        {course.name}
                      </div>
                    </div>
                    <div className="flex justify-between items-center text-xs">
                      <span className="font-bold font-mono text-zinc-500 bg-zinc-200/60 px-2 py-0.5 rounded text-[10px]">
                        {course.code}
                      </span>
                      <span className="font-bold text-zinc-900 font-mono">
                        {count} Active <span className="text-zinc-400 font-normal">/ {totalStudentsInCourse} total</span>
                      </span>
                    </div>
                    {/* Visual Progress Bar with gradient */}
                    <div className="h-2 w-full bg-zinc-150 rounded-full overflow-hidden">
                      <div 
                        className="h-full bg-indigo-600 rounded-full transition-all duration-500"
                        style={{ width: `${Math.max(percentage, 4)}%` }}
                      ></div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Academic Honors Board (Dynamically Computed - Highly Premium Visual addition) */}
          {showHonorsAndTasks && (
            <div className="bg-white border border-zinc-150 rounded-2xl p-6 shadow-xs" id="academic-honors-board">
              <div className="flex items-center justify-between mb-5">
                <h3 className="font-display font-bold text-zinc-955 text-xl flex items-center gap-2.5">
                  <Trophy className="h-5.5 w-5.5 text-amber-500 animate-bounce" />
                  Academic Honors Board
                </h3>
                <span className="text-[10px] uppercase tracking-widest font-bold bg-amber-50 text-amber-700 px-2.5 py-1 rounded-full border border-amber-100">
                  Semester Top Performers
                </span>
              </div>

              {gradedStudents.length === 0 ? (
                <div className="text-center py-10 bg-zinc-50 border border-dashed border-zinc-205 rounded-xl">
                  <Award className="h-8 w-8 text-zinc-300 mx-auto mb-2" />
                  <p className="text-sm font-semibold text-zinc-850">No student grades generated yet.</p>
                  <p className="text-xs text-zinc-450 mt-1">Please issue grades inside the Student Registry to select achievers.</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {gradedStudents.map((item, index) => {
                    let badgeBg = "bg-amber-50 text-amber-700 border-amber-100";
                    let rankLabel = "🏆 Gold Medalist";
                    if (index === 1) {
                      badgeBg = "bg-slate-50 text-slate-700 border-zinc-200";
                      rankLabel = "🥈 1st Runner-up";
                    } else if (index === 2) {
                      badgeBg = "bg-orange-50 text-orange-700 border-orange-100";
                      rankLabel = "🥉 2nd Runner-up";
                    } else if (index > 2) {
                      badgeBg = "bg-indigo-50 text-indigo-700 border-indigo-100";
                      rankLabel = "⭐ Honor Roll";
                    }

                    return (
                      <div 
                        key={item.student.id} 
                        className={`p-4 rounded-xl border flex items-center justify-between hover:scale-[1.01] transition-all duration-205 bg-white shadow-3xs ${
                          index === 0 ? "border-amber-250 ring-2 ring-amber-50" : "border-zinc-150"
                        }`}
                      >
                        <div className="space-y-1.5 truncate pr-2">
                          <div className="flex items-center gap-1.5">
                            <span className={`${badgeBg} py-0.5 px-2 text-[9px] font-black uppercase rounded-md tracking-wider border text-[9px]`}>
                              {rankLabel}
                            </span>
                          </div>
                          <h4 className="font-bold text-zinc-900 truncate text-sm">{item.student.name}</h4>
                          <p className="text-[11px] text-zinc-500 font-medium">
                            {item.courseCode} • Roll: <span className="font-mono">{item.student.rollNo}</span>
                          </p>
                        </div>
                        
                        <div className="text-right shrink-0">
                          <div className="h-12 w-12 rounded-full bg-zinc-950 flex items-center justify-center text-white font-mono font-black border-2 border-white shadow">
                            {item.avgPercentage}%
                          </div>
                          <p className="text-[9px] text-zinc-400 mt-1 font-mono uppercase tracking-wider text-center">Score Index</p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* Interactive Day-to-Day Checklist Desk (Solves bottom spacing perfectly, extreme value addition) */}
          {showHonorsAndTasks && (
            <div className="bg-white border border-zinc-150 rounded-2xl p-6 shadow-xs animate-fade-in" id="quick-taskpad">
              <div className="flex items-center justify-between mb-5">
                <div>
                  <h3 className="font-display font-bold text-zinc-955 text-xl flex items-center gap-2.5">
                    <Activity className="h-5 w-5 text-indigo-600" />
                    Office Reminders & Tasks
                  </h3>
                  <p className="text-xs text-zinc-450 mt-0.5">Maintain current center tasks, checklist steps & classroom guidelines.</p>
                </div>
                <span className="text-[11px] font-mono font-bold bg-zinc-100 text-zinc-750 px-2 py-1 rounded">
                  Pending: {tasks.filter(t => !t.completed).length}
                </span>
              </div>

              <form onSubmit={handleAddTask} className="flex gap-2 mb-4">
                <input
                  type="text"
                  required
                  placeholder="e.g. Call Simran Kaur for graduation certificate printing..."
                  value={newTaskText}
                  onChange={(e) => setNewTaskText(e.target.value)}
                  className="flex-1 bg-zinc-50 border border-zinc-200 rounded-xl px-3.5 py-2 text-xs font-semibold focus:bg-white focus:outline-none focus:ring-1 focus:ring-indigo-500"
                />
                <button 
                  type="submit"
                  className="bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl px-4 py-2 font-bold text-xs inline-flex items-center gap-1 cursor-pointer active:scale-98 transition shadow-sm"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Add
                </button>
              </form>

              <div className="space-y-2">
                {tasks.map(task => (
                  <div 
                    key={task.id} 
                    className={`flex items-center justify-between p-3.5 rounded-xl border group transition-all duration-150 ${
                      task.completed 
                        ? "bg-zinc-50/50 border-zinc-100 text-zinc-400 line-through" 
                        : "bg-white border-zinc-150 hover:bg-zinc-50/20 text-zinc-805"
                    }`}
                  >
                    <div 
                      onClick={() => handleToggleTask(task.id)} 
                      className="flex-1 flex items-center gap-3 cursor-pointer select-none"
                    >
                      {task.completed ? (
                        <CheckSquare className="h-4.5 w-4.5 text-indigo-650" />
                      ) : (
                        <Square className="h-4.5 w-4.5 text-zinc-400" />
                      )}
                      <span className="text-xs font-bold leading-tight">{task.text}</span>
                    </div>
                    
                    <button 
                      onClick={() => handleDeleteTask(task.id)}
                      className="opacity-0 group-hover:opacity-100 text-zinc-400 hover:text-red-500 p-1 rounded transition-all cursor-pointer"
                      title="Delete Reminder"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

        </div>

        {/* Right Side: Ledger ledger feed & Active batches */}
        <div className="space-y-8" id="dash-right-col">
          
          {/* Active Batches status */}
          <div className="bg-white border border-zinc-150 rounded-2xl p-6 shadow-xs hover:border-indigo-100/80 transition-all duration-200" id="batch-stats">
            <h3 className="font-display font-bold text-zinc-955 text-xl mb-5 flex items-center gap-2.5">
              <Calendar className="h-5 w-5 text-indigo-600" />
              Batch Load Analytics
            </h3>
            
            <div className="space-y-4">
              {batches.map(batch => {
                const count = batchCounts[batch.id] || 0;
                const ratio = (count / batch.maxSeats) * 100;
                const isFull = count >= batch.maxSeats;
                
                return (
                  <div key={batch.id} className="p-4 rounded-xl border border-zinc-100 bg-zinc-50 hover:bg-zinc-105 transition-all flex flex-col gap-2">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-zinc-800 text-sm">{batch.name}</span>
                      <span className="text-[10px] bg-zinc-200 text-zinc-700 px-2.5 py-0.5 rounded-full font-semibold">{batch.timeSlot}</span>
                    </div>
                    
                    <div className="flex items-center justify-between text-xs text-zinc-550 mt-1 font-medium">
                      <span>Instructor: {batch.instructor.split(" ")[1] || batch.instructor}</span>
                      <span className={`font-bold ${isFull ? 'text-red-500' : 'text-zinc-850'}`}>
                        {count} / {batch.maxSeats} Students
                      </span>
                    </div>

                    <div className="h-1.5 w-full bg-zinc-200 mt-1 rounded-full overflow-hidden">
                      <div 
                        className={`h-full rounded-full transition-all duration-300 ${isFull ? 'bg-red-500' : 'bg-indigo-600'}`}
                        style={{ width: `${Math.min(ratio, 100)}%` }}
                      ></div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Quick Informational Notice and Core Rules Desk */}
          <div className="bg-gradient-to-br from-zinc-50 to-zinc-100 border border-zinc-200 rounded-2xl p-6 shadow-xs hover:border-zinc-300 transition-all duration-200 animate-fade-in" id="lab-rules-notice">
            <h3 className="font-display font-bold text-zinc-900 text-base mb-3 flex items-center gap-2">
              <Sparkles className="h-4.5 w-4.5 text-indigo-650 animate-pulse" />
              ICE Computer Chauri Chaura Guidelines
            </h3>
            <p className="text-zinc-650 text-xs leading-relaxed mb-4">
              Authorized center instructions for standard computer lab usage, seating limits, and registry synchronization.
            </p>
            <div className="space-y-2.5 text-xs font-medium text-zinc-700">
              <div className="flex gap-2.5 items-start">
                <span className="h-5 w-5 rounded-full bg-zinc-200 text-[10px] flex items-center justify-center shrink-0 font-bold text-zinc-850">1</span>
                <p className="leading-tight">Verify computer system terminals regularly before allocating the slot.</p>
              </div>
              <div className="flex gap-2.5 items-start">
                <span className="h-5 w-5 rounded-full bg-zinc-200 text-[10px] flex items-center justify-center shrink-0 font-bold text-zinc-850">2</span>
                <p className="leading-tight">All fee receipts must be processed directly on the Accounts Ledger panel.</p>
              </div>
              <div className="flex gap-2.5 items-start">
                <span className="h-5 w-5 rounded-full bg-zinc-200 text-[10px] flex items-center justify-center shrink-0 font-bold text-zinc-850">3</span>
                <p className="leading-tight">Weekly back-ups are automatically updated to the secure central database.</p>
              </div>
            </div>
          </div>

          {/* Recent Accounts ledger inflows */}
          <div className="bg-white border border-zinc-150 rounded-2xl p-6 shadow-xs animate-fade-in" id="recent-payments-ledger">
            <h3 className="font-display font-bold text-zinc-955 text-xl mb-5 flex items-center gap-2.5">
              <IndianRupee className="h-5 w-5 text-emerald-650" />
              Recent Accounts Inflows
            </h3>
            
            {recentReceipts.length === 0 ? (
              <div className="text-center py-8 bg-zinc-50 border border-dashed rounded-xl">
                <p className="text-xs text-zinc-550">No receipt logs recorded yet.</p>
              </div>
            ) : (
              <div className="space-y-3.5">
                {recentReceipts.map(rc => {
                  const studentObj = students.find(s => s.id === rc.studentId);
                  return (
                    <div key={rc.id} className="p-3.5 rounded-xl border border-zinc-100 bg-zinc-50/70 hover:bg-zinc-50 transition-all flex justify-between items-center text-xs">
                      <div className="space-y-1">
                        <p className="font-bold text-zinc-900">{studentObj?.name || 'Unknown Candidate'}</p>
                        <p className="text-[10px] text-zinc-450 font-semibold font-mono uppercase tracking-wider">
                          ID: {rc.receiptNumber} • {rc.paymentMode}
                        </p>
                      </div>
                      <div className="text-right">
                        <span className="text-emerald-700 font-extrabold text-xs">
                          +₹{rc.amountPaid.toLocaleString('en-IN')}
                        </span>
                        <p className="text-[9px] text-zinc-400 mt-0.5 font-mono">{rc.paymentDate}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

        </div>
      </div>
    </div>
  );
}
