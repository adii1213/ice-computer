import React, { useState, useEffect } from "react";
import { 
  Calendar, 
  Filter, 
  CheckCircle, 
  XCircle, 
  Clock, 
  Save, 
  Users, 
  Search, 
  TrendingUp, 
  UserCheck, 
  Sparkles,
  Award,
  QrCode,
  Tv,
  Phone,
  Volume2,
  RefreshCw,
  Bell,
  Check,
  Zap,
  Activity
} from "lucide-react";
import { Student, Batch, AttendanceRecord, Teacher } from "../types";
import { api } from "../api";

interface AttendanceManagerProps {
  students: Student[];
  batches: Batch[];
  attendance: AttendanceRecord[];
  onLogAttendance: (attendance: { date: string; studentId: string; status: 'Present' | 'Absent' | 'Late'; remarks?: string }[]) => Promise<void>;
  closedDates?: string[];
  onToggleClosedDate?: (date: string, closed: boolean) => void;
  userRole?: 'admin' | 'student';
  teachers?: Teacher[];
}

export default function AttendanceManager({
  students,
  batches,
  attendance,
  onLogAttendance,
  closedDates = [],
  onToggleClosedDate,
  userRole = 'admin',
  teachers = []
}: AttendanceManagerProps) {
  // Navigation inside Attendance
  const [activeSubTab, setActiveSubTab] = useState<'register' | 'qrPoster' | 'monthlyReport'>('register');
  const [attendanceType, setAttendanceType] = useState<'students' | 'teachers'>('students');

  const todayStr = new Date().toISOString().split("T")[0];

  const [selectedDate, setSelectedDate] = useState<string>(todayStr);
  const isTodayClosed = closedDates.includes(selectedDate);
  const [selectedBatchId, setSelectedBatchId] = useState<string>("all");
  const [searchTerm, setSearchTerm] = useState<string>("");
  const [workingPack, setWorkingPack] = useState<Record<string, { status: 'Present' | 'Absent' | 'Late'; remarks: string }>>({});
  const [isSaving, setIsSaving] = useState<boolean>(false);
  const [saveStatus, setSaveStatus] = useState<'idle' | 'success' | 'error'>('idle');

  // Teacher attendance stats & local states
  const [teachersAttendance, setTeachersAttendance] = useState<{ id: string; date: string; teacherId: string; status: 'Present' | 'Absent' | 'Late'; remarks?: string }[]>([]);
  const [workingTeacherPack, setWorkingTeacherPack] = useState<Record<string, { status: 'Present' | 'Absent' | 'Late'; remarks: string }>>({});
  const [isSavingTeachers, setIsSavingTeachers] = useState<boolean>(false);

  const syncTeachersAttendance = async () => {
    try {
      const data = await api.getTeacherAttendance();
      setTeachersAttendance(data || []);
    } catch (e) {
      console.error("Failed to load teacher attendance register", e);
    }
  };

  useEffect(() => {
    syncTeachersAttendance();
  }, [selectedDate]);

  // Real-time ticking clock for QR Code Terminal
  const [currentTime, setCurrentTime] = useState<string>(new Date().toLocaleTimeString());
  const [qrToken, setQrToken] = useState<string>("ICE-SEC-9x4B2p0Z1");
  const [refreshSeconds, setRefreshSeconds] = useState<number>(30);

  // Filter students based on Batch and Search string
  const activeStudents = students.filter(st => st.status === 'Active');
  const filteredStudents = activeStudents.filter(st => {
    const matchesBatch = selectedBatchId === "all" || st.batchId === selectedBatchId;
    const matchesSearch = st.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          st.rollNo.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesBatch && matchesSearch;
  });

  // Monthly report state
  const [selectedMonth, setSelectedMonth] = useState<string>(() => {
    const now = new Date();
    const y = now.getFullYear();
    const m = String(now.getMonth() + 1).padStart(2, '0');
    return `${y}-${m}`;
  });

  const daysInMonth = React.useMemo(() => {
    if (!selectedMonth) return 30;
    const [year, month] = selectedMonth.split("-").map(Number);
    return new Date(year, month, 0).getDate();
  }, [selectedMonth]);

  const daysArray = React.useMemo(() => {
    return Array.from({ length: daysInMonth }, (_, i) => i + 1);
  }, [daysInMonth]);

  const monthlyReportStats = React.useMemo(() => {
    const recordsForMonth = attendance.filter(rec => rec.date.startsWith(selectedMonth));
    
    let totalLogsCount = 0;
    let sumOfAllPercentages = 0;
    let criticalCount = 0;
    
    const studentsStats = filteredStudents.map(student => {
      const studentRecords = recordsForMonth.filter(r => r.studentId === student.id);
      
      // Filter out records on center-closed dates
      const activeStudentRecords = studentRecords.filter(rec => !closedDates.includes(rec.date));
      
      let present = 0;
      let late = 0;
      let absent = 0;
      
      activeStudentRecords.forEach(rec => {
        if (rec.status === 'Present') present++;
        else if (rec.status === 'Late') late++;
        else if (rec.status === 'Absent') absent++;
      });
      
      const logged = present + late + absent;
      totalLogsCount += logged;
      
      const ratio = logged > 0 
        ? Math.round(((present + late * 0.5) / logged) * 100)
        : 0;
        
      sumOfAllPercentages += ratio;
      if (logged > 0 && ratio < 60) {
        criticalCount++;
      } else if (logged === 0) {
        criticalCount++;
      }
      
      const dailyMap: Record<number, 'Present' | 'Absent' | 'Late'> = {};
      studentRecords.forEach(rec => {
        const parts = rec.date.split("-");
        const dayNum = Number(parts[2]);
        if (!isNaN(dayNum)) {
          dailyMap[dayNum] = rec.status;
        }
      });
      
      return {
        student,
        present,
        late,
        absent,
        logged,
        ratio,
        dailyMap
      };
    });

    let topAttendeeName = "None";
    let topAttendeePct = -1;
    studentsStats.forEach(st => {
      if (st.ratio > topAttendeePct && st.logged > 0) {
        topAttendeePct = st.ratio;
        topAttendeeName = st.student.name;
      }
    });

    const averageMonthPct = studentsStats.length > 0
      ? Math.round(sumOfAllPercentages / studentsStats.length)
      : 105; // Fallback or standard initial

    return {
      studentsStats,
      averageMonthPct: averageMonthPct > 100 ? 100 : averageMonthPct,
      topAttendeeName,
      topAttendeePct: topAttendeePct === -1 ? 0 : topAttendeePct,
      criticalCount,
      totalLogsCount
    };
  }, [filteredStudents, attendance, selectedMonth, closedDates]);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date().toLocaleTimeString());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // Countdown timer for rotating security tokens of QR attendance
  useEffect(() => {
    if (activeSubTab === 'qrPoster') {
      const tokenTimer = setInterval(() => {
        setRefreshSeconds(prev => {
          if (prev <= 1) {
            setQrToken(`ICE-SEC-${Math.random().toString(36).substring(2, 7).toUpperCase()}-${Math.floor(100 + Math.random() * 900)}`);
            return 30;
          }
          return prev - 1;
        });
      }, 1000);
      return () => clearInterval(tokenTimer);
    }
  }, [activeSubTab]);

  // Load existing attendance for the selected date on mount or when date changes
  useEffect(() => {
    const dailyRecords = attendance.filter(a => a.date === selectedDate);
    const initialPack: Record<string, { status: 'Present' | 'Absent' | 'Late'; remarks: string }> = {};
    
    students.forEach(st => {
      const match = dailyRecords.find(a => a.studentId === st.id);
      initialPack[st.id] = {
        status: match ? match.status : 'Present', // default to Present
        remarks: match && match.remarks ? match.remarks : ""
      };
    });
    
    setWorkingPack(initialPack);
    setSaveStatus('idle');
  }, [selectedDate, attendance, students]);

  // Synchronize working teacher pack when teachers list, selected date or backend attendance changes
  useEffect(() => {
    if (!teachers) return;
    const dailyRecords = teachersAttendance.filter(a => a.date === selectedDate);
    const initialPack: Record<string, { status: 'Present' | 'Absent' | 'Late'; remarks: string }> = {};
    
    teachers.forEach(t => {
      const match = dailyRecords.find(a => a.teacherId === t.id);
      initialPack[t.id] = {
        status: match ? match.status : 'Present', // default to Present
        remarks: match && match.remarks ? match.remarks : ""
      };
    });
    
    setWorkingTeacherPack(initialPack);
  }, [selectedDate, teachersAttendance, teachers]);

  const handleTeacherStatusChange = (teacherId: string, status: 'Present' | 'Absent' | 'Late') => {
    setWorkingTeacherPack(prev => ({
      ...prev,
      [teacherId]: {
        ...prev[teacherId],
        status
      }
    }));
  };

  const handleTeacherRemarkChange = (teacherId: string, remarks: string) => {
    setWorkingTeacherPack(prev => ({
      ...prev,
      [teacherId]: {
        ...prev[teacherId],
        remarks
      }
    }));
  };

  const handleSaveTeacherAttendance = async () => {
    setIsSavingTeachers(true);
    setSaveStatus('idle');
    try {
      const payload = Object.entries(workingTeacherPack).map(([teacherId, val]) => {
        const data = val as { status: 'Present' | 'Absent' | 'Late'; remarks: string };
        return {
          date: selectedDate,
          teacherId,
          status: data.status,
          remarks: data.remarks
        };
      });
      await api.logTeacherAttendance(payload);
      setSaveStatus('success');
      await syncTeachersAttendance();
      setTimeout(() => setSaveStatus('idle'), 3000);
    } catch (err) {
      console.error(err);
      setSaveStatus('error');
    } finally {
      setIsSavingTeachers(false);
    }
  };

  const markAllTeachersStatus = (newStatus: 'Present' | 'Absent' | 'Late') => {
    const updated = { ...workingTeacherPack };
    teachers.forEach(t => {
      updated[t.id] = { ...updated[t.id], status: newStatus };
    });
    setWorkingTeacherPack(updated);
  };

  // Bulk update all filtered students on screen
  const markAllStatus = (newStatus: 'Present' | 'Absent' | 'Late') => {
    const updated = { ...workingPack };
    filteredStudents.forEach(st => {
      if (updated[st.id]) {
        updated[st.id] = { ...updated[st.id], status: newStatus };
      } else {
        updated[st.id] = { status: newStatus, remarks: "" };
      }
    });
    setWorkingPack(updated);
  };

  const handleStatusChange = (studentId: string, status: 'Present' | 'Absent' | 'Late') => {
    setWorkingPack(prev => ({
      ...prev,
      [studentId]: {
        ...prev[studentId],
        status
      }
    }));
  };

  const handleRemarkChange = (studentId: string, remarks: string) => {
    setWorkingPack(prev => ({
      ...prev,
      [studentId]: {
        ...prev[studentId],
        remarks
      }
    }));
  };

  const handleSaveAttendance = async () => {
    setIsSaving(true);
    setSaveStatus('idle');
    try {
      const payload = Object.entries(workingPack).map(([studentId, data]) => {
        const item = data as { status: 'Present' | 'Absent' | 'Late'; remarks: string };
        return {
          date: selectedDate,
          studentId,
          status: item.status,
          remarks: item.remarks
        };
      });
      
      await onLogAttendance(payload);
      setSaveStatus('success');
      setTimeout(() => setSaveStatus('idle'), 3000);
    } catch (err) {
      console.error(err);
      setSaveStatus('error');
    } finally {
      setIsSaving(false);
    }
  };

  // Real-time calculation of statistics for the current filtered list
  const currentStats = filteredStudents.reduce(
    (acc, st) => {
      const record = workingPack[st.id];
      const status = record ? record.status : 'Present';
      if (status === 'Present') acc.present++;
      else if (status === 'Absent') acc.absent++;
      else if (status === 'Late') acc.late++;
      return acc;
    },
    { present: 0, absent: 0, late: 0 }
  );

  const presentPercentage = filteredStudents.length > 0 
    ? Math.round(((currentStats.present + currentStats.late * 0.5) / filteredStudents.length) * 100)
    : 100;

  // Filter attendance logged for active date (to show in Live checkin terminal ticker)
  const scannedThisDate = attendance.filter(a => a.date === selectedDate && a.status === 'Present');
  const getStudentName = (id: string) => students.find(s => s.id === id)?.name || "Academic Trainee";
  const getStudentRoll = (id: string) => students.find(s => s.id === id)?.rollNo || "ICE-T-000";
  const getStudentBatch = (id: string) => {
    const s = students.find(st => st.id === id);
    if (!s) return "N/A";
    const b = batches.find(bat => bat.id === s.batchId);
    return b ? b.name : "N/A";
  };

  return (
    <div className="space-y-6 animate-fade-in pb-12" id="attendance-module-container">
      
      {/* Header Panel */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between border-b border-zinc-150 pb-6 gap-6" id="attendance-header-cluster">
        <div>
          <h2 className="text-3xl font-display font-black text-zinc-950 tracking-tight flex items-center gap-2.5">
            <UserCheck className="h-8 w-8 text-indigo-650" />
            Computer Lab Attendance Register
          </h2>
          <p className="text-sm text-zinc-500 mt-1 font-medium">
            Manage daily trainee logins, view computer slots, or display the dynamic self-attendance QR Poster for mobile devices.
          </p>
        </div>

        {/* Dynamic Mode Switcher */}
        <div className="flex items-center gap-1 bg-zinc-100 p-1 rounded-xl border border-zinc-200 self-start lg:self-center" id="mode-switcher-deck">
          <button
            type="button"
            id="subtab-register-trigger"
            onClick={() => setActiveSubTab('register')}
            className={`px-3 sm:px-4 py-2 text-xs font-bold rounded-lg transition duration-155 cursor-pointer flex items-center gap-1.5 ${
              activeSubTab === 'register' 
                ? "bg-white text-zinc-950 shadow-xs border border-zinc-200" 
                : "text-zinc-500 hover:text-zinc-800"
            }`}
          >
            <Users className="h-4 w-4 text-zinc-500" />
            Roster Checklist
          </button>
          
          <button
            type="button"
            id="subtab-qrposter-trigger"
            onClick={() => setActiveSubTab('qrPoster')}
            className={`px-3 sm:px-4 py-2 text-xs font-bold rounded-lg transition duration-155 cursor-pointer flex items-center gap-2 ${
              activeSubTab === 'qrPoster' 
                ? "bg-white text-zinc-950 shadow-xs border border-zinc-200" 
                : "text-zinc-500 hover:text-zinc-800"
            }`}
          >
            <QrCode className="h-4 w-4 text-indigo-600 animate-pulse" />
            Classroom QR Poster
          </button>

          <button
            type="button"
            id="subtab-monthlyreport-trigger"
            onClick={() => setActiveSubTab('monthlyReport')}
            className={`px-3 sm:px-4 py-2 text-xs font-bold rounded-lg transition duration-155 cursor-pointer flex items-center gap-1.5 ${
              activeSubTab === 'monthlyReport' 
                ? "bg-white text-zinc-950 shadow-xs border border-zinc-200" 
                : "text-zinc-500 hover:text-zinc-800"
            }`}
          >
            <Calendar className="h-4 w-4 text-emerald-600" />
            Monthly Sheet (मासिक)
          </button>
        </div>
      </div>

      {activeSubTab === 'register' && (
        <>
          {/* Global Stats indicators */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4" id="regs-summary-widget">
            <div className="bg-emerald-50 border border-emerald-100 rounded-2xl p-4 flex items-center gap-4 shadow-3xs hover:shadow-2xs transition">
              <div className="h-10 w-10 rounded-xl bg-emerald-500 flex items-center justify-center text-white shrink-0">
                <CheckCircle className="h-5.5 w-5.5" />
              </div>
              <div className="text-left">
                <span className="text-[10px] uppercase font-bold text-emerald-600 tracking-wider block">Present Roster</span>
                <span className="font-black text-xl text-zinc-900 block mt-0.5">{currentStats.present} students</span>
              </div>
            </div>

            <div className="bg-rose-50 border border-rose-100 rounded-2xl p-4 flex items-center gap-4 shadow-3xs hover:shadow-2xs transition">
              <div className="h-10 w-10 rounded-xl bg-rose-500 flex items-center justify-center text-white shrink-0">
                <XCircle className="h-5.5 w-5.5" />
              </div>
              <div className="text-left">
                <span className="text-[10px] uppercase font-bold text-rose-600 tracking-wider block">Absent / Leave</span>
                <span className="font-black text-xl text-zinc-900 block mt-0.5">{currentStats.absent} students</span>
              </div>
            </div>

            <div className="bg-amber-50 border border-amber-100 rounded-2xl p-4 flex items-center gap-4 shadow-3xs hover:shadow-2xs transition">
              <div className="h-10 w-10 rounded-xl bg-amber-500 flex items-center justify-center text-white shrink-0">
                <Clock className="h-5.5 w-5.5" />
              </div>
              <div className="text-left">
                <span className="text-[10px] uppercase font-bold text-amber-600 tracking-wider block">Late (Grace hours)</span>
                <span className="font-black text-xl text-zinc-900 block mt-0.5">{currentStats.late} students</span>
              </div>
            </div>

            <div className="bg-indigo-50 border border-indigo-100 rounded-2xl p-4 flex items-center gap-4 shadow-3xs hover:shadow-2xs transition">
              <div className="h-10 w-10 rounded-xl bg-indigo-600 flex items-center justify-center text-white shrink-0">
                <Activity className="h-5.5 w-5.5 animate-pulse" />
              </div>
              <div className="text-left">
                <span className="text-[10px] uppercase font-bold text-indigo-650 tracking-wider block">Average Attendance</span>
                <span className="font-black text-xl text-zinc-900 block mt-0.5">{presentPercentage}% Ratio</span>
              </div>
            </div>
          </div>

          {/* Control desk filter bar */}
          <div className="bg-white border border-zinc-150 rounded-2xl p-5 shadow-xs grid grid-cols-1 md:grid-cols-4 gap-4 items-end" id="attendance-filters">
            <div>
              <label className="block text-[11px] font-bold text-zinc-450 uppercase tracking-widest mb-1.5 flex items-center gap-1.5 leading-none">
                <Calendar className="h-3.5 w-3.5 text-zinc-400" />
                Date Selection
              </label>
              <input
                id="att-date-picker"
                type="date"
                value={selectedDate}
                max={todayStr}
                onChange={(e) => {
                  const val = e.target.value;
                  if (val <= todayStr) {
                    setSelectedDate(val);
                  } else {
                    setSelectedDate(todayStr);
                  }
                }}
                className="w-full bg-zinc-50 border border-zinc-200 hover:bg-zinc-100/30 font-semibold focus:bg-white text-xs text-zinc-800 rounded-xl px-3 py-2.5 outline-none transition focus:ring-1 focus:ring-indigo-500"
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold text-zinc-450 uppercase tracking-widest mb-1.5 flex items-center gap-1.5 leading-none">
                <Filter className="h-3.5 w-3.5 text-zinc-400" />
                Class Batch Slot
              </label>
              <select
                id="att-batch-select"
                value={selectedBatchId}
                onChange={(e) => setSelectedBatchId(e.target.value)}
                className="w-full bg-zinc-50 border border-zinc-200 hover:bg-zinc-100/35 font-semibold focus:bg-white text-xs text-zinc-800 rounded-xl px-3 py-2.5 outline-none transition focus:ring-1 focus:ring-indigo-500 cursor-pointer"
              >
                <option value="all">📅 All Batch Co-horts</option>
                {batches.map(b => (
                  <option key={b.id} value={b.id}>{b.name} ({b.timeSlot})</option>
                ))}
              </select>
            </div>

            <div className="md:col-span-1">
              <label className="block text-[11px] font-bold text-zinc-450 uppercase tracking-widest mb-1.5 flex items-center gap-1.5 leading-none">
                <Search className="h-3.5 w-3.5 text-zinc-400" />
                Search Candidate Roll
              </label>
              <div className="relative">
                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-zinc-400" />
                <input
                  id="att-search-field"
                  type="text"
                  placeholder="Type name or roll..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full bg-zinc-50 border border-zinc-200 focus:bg-white text-xs text-zinc-800 rounded-xl pl-9.5 pr-4 py-2.5 outline-none transition focus:ring-1 focus:ring-indigo-500 font-semibold"
                />
              </div>
            </div>

            <div className="md:col-span-1">
              <label className="block text-[11px] font-bold text-zinc-450 uppercase tracking-widest mb-1.5 flex items-center gap-1.5 leading-none">
                <span className={`h-1.5 w-1.5 rounded-full ${isTodayClosed ? 'bg-rose-500 animate-ping' : 'bg-emerald-500 animate-pulse'}`}></span>
                Center Status / ऑपरेशन
              </label>
              <button
                type="button"
                id="toggle-holiday-btn"
                disabled={userRole !== 'admin'}
                onClick={() => onToggleClosedDate && onToggleClosedDate(selectedDate, !isTodayClosed)}
                className={`w-full text-left flex items-center justify-between px-3 py-2 rounded-xl text-xs font-bold transition duration-150 border cursor-pointer ${
                  isTodayClosed 
                    ? "bg-rose-50 border-rose-200 text-rose-700 hover:bg-rose-100" 
                    : "bg-emerald-50 border-emerald-100 text-emerald-800 hover:bg-emerald-100/50"
                } ${userRole !== 'admin' ? 'opacity-80 cursor-not-allowed' : ''}`}
                title={userRole !== 'admin' ? "Only administrators can declare holidays" : "Click to toggle Holiday status"}
              >
                <div className="flex items-center gap-1.5 truncate">
                  {isTodayClosed ? (
                    <>
                      <XCircle className="h-4 w-4 text-rose-500 shrink-0" />
                      <div className="text-left">
                        <span className="block text-[10px] uppercase font-black leading-none text-rose-600">Closed</span>
                        <span className="text-[9px] text-rose-500 block mt-0.5 whitespace-nowrap">आज बंद है</span>
                      </div>
                    </>
                  ) : (
                    <>
                      <CheckCircle className="h-4 w-4 text-emerald-600 shrink-0" />
                      <div className="text-left">
                        <span className="block text-[10px] uppercase font-black leading-none text-emerald-700">Open</span>
                        <span className="text-[9px] text-emerald-600 block mt-0.5 whitespace-nowrap">आज चालू है</span>
                      </div>
                    </>
                  )}
                </div>
                {userRole === 'admin' && (
                  <span className="text-[10px] font-mono uppercase bg-white border border-zinc-200 px-1.5 py-0.5 rounded shadow-3xs hover:scale-105 active:scale-95 transition-all text-zinc-650 shrink-0 ml-1">
                    Set
                  </span>
                )}
              </button>
            </div>
          </div>

          {/* Main workspace layout */}
          {isTodayClosed ? (
            <div 
              className="bg-zinc-50 border border-dashed border-zinc-250 rounded-3xl p-16 text-center shadow-3xs max-w-4xl mx-auto flex flex-col items-center justify-center gap-5 my-6 animate-fade-in" 
              id="center-closed-placeholder-card"
            >
              <div className="h-16 w-16 rounded-2xl bg-amber-500/10 border border-amber-200 text-amber-600 flex items-center justify-center animate-pulse">
                <Calendar className="h-8 w-8" />
              </div>
              <div className="text-center space-y-2">
                <h3 className="font-display font-black text-2xl text-zinc-950">Academy Center is Closed / आज सेंटर बंद (छुट्टी) है</h3>
                <p className="text-sm text-zinc-550 max-w-md mx-auto leading-relaxed font-semibold">
                  This date (<span className="font-bold underline text-indigo-650">{selectedDate}</span>) has been marked as closed or holiday. Trainees are off on this day, and no attendance entries are recorded.
                </p>
                <div className="inline-block bg-white border border-zinc-200 text-zinc-650 px-4 py-1.5 rounded-full text-xs font-mono font-bold shadow-6xs">
                  🌴 status: VACATION (राष्ट्रीय/साप्ताहिक अवकाश या विशेष बंद)
                </div>
              </div>
              
              {userRole === 'admin' ? (
                <div className="flex flex-col items-center gap-2 mt-2">
                  <p className="text-[11px] text-zinc-400 font-bold transition">Want to log attendance instead?</p>
                  <button
                    type="button"
                    onClick={() => onToggleClosedDate && onToggleClosedDate(selectedDate, false)}
                    className="bg-indigo-650 hover:bg-indigo-700 hover:scale-[1.02] text-white px-5 py-2.5 rounded-xl text-xs font-black uppercase tracking-wider transition-all shadow-sm shadow-indigo-650/15 cursor-pointer flex items-center gap-2"
                  >
                    <Check className="h-4 w-4" />
                    Reopen & Enable Log Roster / आज सेंटर खोलें
                  </button>
                </div>
              ) : (
                <p className="text-xs text-zinc-450 italic mt-2">
                  Only academy directors or lead teachers can toggle center holiday configuration.
                </p>
              )}
            </div>
          ) : (
            <div className="space-y-4">
              {/* Selector for Student Attendance vs Teacher Attendance */}
              <div className="flex bg-zinc-100 p-1 rounded-xl border border-zinc-200 shadow-3xs max-w-sm" id="students-teachers-subtab-switch">
                <button
                  type="button"
                  onClick={() => setAttendanceType('students')}
                  className={`flex-1 py-1.5 text-xs font-bold rounded-lg transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                    attendanceType === 'students'
                      ? 'bg-white text-zinc-950 shadow-xs border border-zinc-200'
                      : 'text-zinc-500 hover:text-zinc-850'
                  }`}
                >
                  <Users className="h-3.5 w-3.5 text-zinc-500" />
                  Students / छात्र ({students.filter(s => s.status === 'Active').length})
                </button>
                <button
                  type="button"
                  onClick={() => setAttendanceType('teachers')}
                  className={`flex-1 py-1.5 text-xs font-bold rounded-lg transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                    attendanceType === 'teachers'
                      ? 'bg-white text-zinc-950 shadow-xs border border-zinc-200'
                      : 'text-zinc-500 hover:text-zinc-855'
                  }`}
                >
                  <UserCheck className="h-3.5 w-3.5 text-indigo-650" />
                  Teachers / शिक्षक ({teachers.length})
                </button>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6" id="attendance-register-grid">
              
              {attendanceType === 'students' ? (
                /* Student Checklist Panel */
                <div className="lg:col-span-2 bg-white border border-zinc-150 rounded-2xl overflow-hidden shadow-6xs flex flex-col justify-between" id="attendance-roster-box-students">
                  <div>
                    <div className="border-b border-zinc-150 px-6 py-4.5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 bg-zinc-50/50" id="roster-box-header-students">
                      <div>
                        <h3 className="font-display font-black text-zinc-950 text-lg">Student Daily Log Sheet</h3>
                        <p className="text-[11px] text-zinc-450 font-medium">Verify or overwrite digital student attendance register bounds.</p>
                      </div>
                      
                      {userRole === 'admin' && filteredStudents.length > 0 && (
                        <div className="flex items-center gap-1 bg-zinc-200/50 rounded-lg p-1 border border-zinc-200/60" id="bulk-apply-tools-students">
                          <span className="text-[10px] font-mono text-zinc-500 px-1.5 font-bold">ALL:</span>
                          <button 
                            type="button" 
                            onClick={() => markAllStatus('Present')}
                            className="bg-emerald-600 hover:bg-emerald-700 text-white rounded-md px-2.5 py-1 text-[9px] font-black tracking-wider uppercase cursor-pointer"
                          >
                            Present
                          </button>
                          <button 
                            type="button" 
                            onClick={() => markAllStatus('Absent')}
                            className="bg-rose-600 hover:bg-rose-700 text-white rounded-md px-2 py-1 text-[9px] font-black tracking-wider uppercase cursor-pointer"
                          >
                            Absent
                          </button>
                        </div>
                      )}
                    </div>

                    {filteredStudents.length === 0 ? (
                      <div className="py-24 text-center px-4" id="roster-empty-display-students">
                        <Users className="h-12 w-12 text-zinc-300 mx-auto mb-4" />
                        <h4 className="font-bold text-zinc-800 text-sm">No Active Students Matched</h4>
                        <p className="text-zinc-500 text-xs mt-1 max-w-xs mx-auto font-medium">
                          Ensure chosen batch slots have candidates active, or clear search queries.
                        </p>
                      </div>
                    ) : (
                      <div className="overflow-x-auto" id="roster-scroller-students">
                        <table className="w-full text-left border-collapse" id="roster-sheet-grid-table-students">
                          <thead>
                            <tr className="bg-zinc-50/60 border-b border-zinc-150 text-[10px] font-bold text-zinc-400 uppercase tracking-widest">
                              <th className="py-3 px-6">Roll & Candidate profile</th>
                              <th className="py-3 px-6">Terminal Check-In Status</th>
                              <th className="py-3 px-6">Academic Leave notes / Remarks</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-zinc-100 text-xs">
                            {filteredStudents.map(st => {
                              const record = workingPack[st.id] || { status: 'Present', remarks: "" };
                              return (
                                <tr key={st.id} className="hover:bg-zinc-50/50 transition">
                                  <td className="py-3.5 px-6">
                                    <div>
                                      <p className="font-bold text-zinc-900 text-sm">{st.name}</p>
                                      <div className="flex items-center gap-2 mt-1 font-medium">
                                        <span className="text-[10px] font-mono bg-zinc-100 text-zinc-650 px-1.5 py-0.5 rounded font-bold">
                                          {st.rollNo}
                                        </span>
                                        {st.pcNumber && (
                                          <span className="text-[9px] bg-indigo-50 text-indigo-750 px-1.5 py-0.5 rounded-full font-bold">
                                            PC #{st.pcNumber}
                                          </span>
                                        )}
                                      </div>
                                    </div>
                                  </td>

                                  <td className="py-3.5 px-6">
                                    {userRole === 'student' ? (
                                      <span className={`inline-flex items-center text-[11px] font-bold rounded-lg px-2.5 py-1 ${
                                        record.status === 'Present' 
                                          ? "bg-emerald-50 text-emerald-850" 
                                          : record.status === 'Late'
                                          ? "bg-amber-50 text-amber-850"
                                          : "bg-rose-50 text-rose-850"
                                      }`}>
                                        <span className={`h-1.5 w-1.5 rounded-full mr-1.5 ${
                                          record.status === 'Present' 
                                            ? "bg-emerald-500" 
                                            : record.status === 'Late'
                                            ? "bg-amber-500"
                                            : "bg-rose-500"
                                        }`}></span>
                                        {record.status}
                                      </span>
                                    ) : (
                                      <div className="flex items-center gap-1.5" id={`status-button-group-${st.id}`}>
                                        <button
                                          type="button"
                                          onClick={() => handleStatusChange(st.id, 'Present')}
                                          className={`px-2.5 py-1 rounded-md text-[10px] font-bold uppercase transition cursor-pointer border ${
                                            record.status === 'Present'
                                              ? "bg-emerald-600 border-emerald-600 text-white shadow-3xs"
                                              : "bg-white border-zinc-200 text-zinc-500 hover:bg-zinc-50"
                                          }`}
                                        >
                                          P
                                        </button>
                                        <button
                                          type="button"
                                          onClick={() => handleStatusChange(st.id, 'Late')}
                                          className={`px-2.5 py-1 rounded-md text-[10px] font-bold uppercase transition cursor-pointer border ${
                                            record.status === 'Late'
                                              ? "bg-amber-500 border-amber-500 text-white shadow-3xs"
                                              : "bg-white border-zinc-200 text-zinc-500 hover:bg-zinc-50"
                                          }`}
                                        >
                                          L
                                        </button>
                                        <button
                                          type="button"
                                          onClick={() => handleStatusChange(st.id, 'Absent')}
                                          className={`px-2.5 py-1 rounded-md text-[10px] font-bold uppercase transition cursor-pointer border ${
                                            record.status === 'Absent'
                                              ? "bg-rose-600 border-rose-600 text-white shadow-3xs"
                                              : "bg-white border-zinc-200 text-zinc-400 hover:bg-zinc-100"
                                          }`}
                                        >
                                          A
                                        </button>
                                      </div>
                                    )}
                                  </td>

                                  <td className="py-3.5 px-6">
                                    {userRole === 'student' ? (
                                      <p className="text-zinc-500 italic max-w-xs truncate font-medium">
                                        {record.remarks || "No supplementary notes entry."}
                                      </p>
                                    ) : (
                                      <input
                                        id={`remark-field-${st.id}`}
                                        type="text"
                                        value={record.remarks}
                                        placeholder="Add notes like Medical leave, QR-scanned, etc."
                                        onChange={(e) => handleRemarkChange(st.id, e.target.value)}
                                        className="w-full bg-zinc-50 hover:bg-zinc-100 border border-zinc-200 focus:bg-white px-2.5 py-1.5 rounded-lg outline-none text-xs text-zinc-700 transition"
                                      />
                                    )}
                                  </td>
                                </tr>
                              );
                            })}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </div>

                  {userRole === 'admin' && filteredStudents.length > 0 && (
                    <div className="p-4 bg-zinc-50 border-t border-zinc-150 flex items-center justify-between gap-4" id="roster-footer-students">
                      <div className="flex items-center gap-2 text-[11px] text-zinc-500 font-bold">
                        <TrendingUp className="h-4 w-4 text-emerald-500" />
                        <span>Calculated Roster present percentage: {presentPercentage}% ratio</span>
                      </div>

                      <button
                        id="btn-save-attendance-record-students"
                        type="button"
                        onClick={handleSaveAttendance}
                        disabled={isSaving}
                        className="bg-indigo-600 hover:bg-indigo-700 active:scale-[0.99] disabled:opacity-50 text-white flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-bold font-display cursor-pointer transition shadow-md shadow-indigo-100"
                      >
                        <Save className="h-4 w-4 shrink-0" />
                        {isSaving ? "Syncing..." : "Commit Student Register"}
                      </button>
                    </div>
                  )}
                </div>
              ) : (
                /* Teacher Checklist Panel */
                <div className="lg:col-span-2 bg-white border border-zinc-150 rounded-2xl overflow-hidden shadow-6xs flex flex-col justify-between" id="attendance-roster-box-teachers">
                  <div>
                    <div className="border-b border-zinc-150 px-6 py-4.5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 bg-zinc-50/50" id="roster-box-header-teachers">
                      <div>
                        <h3 className="font-display font-black text-zinc-950 text-lg">Teacher Daily Attendance</h3>
                        <p className="text-[11px] text-zinc-450 font-medium">Log and track educator schedules and session readiness metrics.</p>
                      </div>

                      {userRole === 'admin' && teachers.length > 0 && (
                        <div className="flex items-center gap-1 bg-zinc-200/50 rounded-lg p-1 border border-zinc-200/60" id="bulk-apply-tools-teachers">
                          <span className="text-[10px] font-mono text-zinc-500 px-1.5 font-bold">ALL:</span>
                          <button 
                            type="button" 
                            onClick={() => markAllTeachersStatus('Present')}
                            className="bg-emerald-600 hover:bg-emerald-700 text-white rounded-md px-2.5 py-1 text-[9px] font-black tracking-wider uppercase cursor-pointer"
                          >
                            Present
                          </button>
                          <button 
                            type="button" 
                            onClick={() => markAllTeachersStatus('Absent')}
                            className="bg-rose-600 hover:bg-rose-700 text-white rounded-md px-2 py-1 text-[9px] font-black tracking-wider uppercase cursor-pointer"
                          >
                            Absent
                          </button>
                        </div>
                      )}
                    </div>

                    {teachers.length === 0 ? (
                      <div className="py-24 text-center px-4" id="roster-empty-display-teachers">
                        <Users className="h-12 w-12 text-zinc-300 mx-auto mb-4" />
                        <h4 className="font-bold text-zinc-800 text-sm">No Active Teachers Registered</h4>
                        <p className="text-zinc-500 text-xs mt-1 max-w-xs mx-auto font-medium">
                          Please register instructors in the Pay/Staff directory first to execute log registries.
                        </p>
                      </div>
                    ) : (
                      <div className="overflow-x-auto" id="roster-scroller-teachers">
                        <table className="w-full text-left border-collapse" id="roster-sheet-grid-table-teachers">
                          <thead>
                            <tr className="bg-zinc-50/60 border-b border-zinc-150 text-[10px] font-bold text-zinc-400 uppercase tracking-widest">
                              <th className="py-3 px-6">Teacher Profile & Qualification</th>
                              <th className="py-3 px-6">Daily Status Check-In</th>
                              <th className="py-3 px-6">Remarks & Academic Notes</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-zinc-100 text-xs">
                            {teachers.map(t => {
                              const record = workingTeacherPack[t.id] || { status: 'Present', remarks: "" };
                              return (
                                <tr key={t.id} className="hover:bg-zinc-50/50 transition">
                                  <td className="py-4 px-6">
                                    <div>
                                      <p className="font-bold text-zinc-900 text-sm">{t.name}</p>
                                      <p className="text-[10px] text-zinc-500 mt-0.5 font-medium">{t.role} • {t.qualification}</p>
                                    </div>
                                  </td>

                                  <td className="py-4 px-6">
                                    <div className="flex items-center gap-1.5" id={`status-button-group-teacher-${t.id}`}>
                                      <button
                                        type="button"
                                        onClick={() => handleTeacherStatusChange(t.id, 'Present')}
                                        className={`px-3 py-1 rounded-md text-[10px] font-bold uppercase transition cursor-pointer border ${
                                          record.status === 'Present'
                                            ? "bg-emerald-600 border-emerald-600 text-white shadow-3xs"
                                            : "bg-white border-zinc-200 text-zinc-500 hover:bg-zinc-50"
                                        }`}
                                      >
                                        P
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() => handleTeacherStatusChange(t.id, 'Late')}
                                        className={`px-3 py-1 rounded-md text-[10px] font-bold uppercase transition cursor-pointer border ${
                                          record.status === 'Late'
                                            ? "bg-amber-500 border-amber-500 text-white shadow-3xs"
                                            : "bg-white border-zinc-200 text-zinc-500 hover:bg-zinc-50"
                                        }`}
                                      >
                                        L
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() => handleTeacherStatusChange(t.id, 'Absent')}
                                        className={`px-3 py-1 rounded-md text-[10px] font-bold uppercase transition cursor-pointer border ${
                                          record.status === 'Absent'
                                            ? "bg-rose-600 border-rose-600 text-white shadow-3xs"
                                            : "bg-white border-zinc-200 text-zinc-400 hover:bg-zinc-100"
                                        }`}
                                      >
                                        A
                                      </button>
                                    </div>
                                  </td>

                                  <td className="py-4 px-6">
                                    <input
                                      id={`remark-field-teacher-${t.id}`}
                                      type="text"
                                      value={record.remarks}
                                      placeholder="Leave details, half day, remarks..."
                                      onChange={(e) => handleTeacherRemarkChange(t.id, e.target.value)}
                                      className="w-full bg-zinc-50 hover:bg-zinc-100 border border-zinc-200 focus:bg-white px-2.5 py-1.5 rounded-lg outline-none text-xs text-zinc-700 transition font-medium"
                                    />
                                  </td>
                                </tr>
                              );
                            })}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </div>

                  {userRole === 'admin' && teachers.length > 0 && (
                    <div className="p-4 bg-zinc-50 border-t border-zinc-150 flex items-center justify-between gap-4" id="roster-footer-teachers">
                      <div className="text-[11px] text-zinc-500 font-bold">
                        <span>Check-ins recorded for date: {selectedDate}</span>
                      </div>

                      <button
                        id="btn-save-attendance-record-teachers"
                        type="button"
                        onClick={handleSaveTeacherAttendance}
                        disabled={isSavingTeachers}
                        className="bg-indigo-650 hover:bg-indigo-700 active:scale-[0.99] disabled:opacity-50 text-white flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-bold font-display cursor-pointer transition shadow-md shadow-indigo-150"
                      >
                        <Save className="h-4 w-4 shrink-0" />
                        {isSavingTeachers ? "Syncing..." : "Commit Teacher Register"}
                      </button>
                    </div>
                  )}
                </div>
              )}

            {/* Right section: Analytics & Guidelines */}
            <div className="space-y-6" id="attendance-side-widgets">
              
              {/* Analytics meter panel */}
              <div className="bg-gradient-to-br from-indigo-900 via-indigo-950 to-zinc-950 text-white border border-indigo-950 rounded-2xl p-6 shadow-md relative overflow-hidden" id="attendance-meter-card">
                <div className="absolute right-0 top-0 h-40 w-40 bg-indigo-500/10 rounded-full blur-3xl"></div>
                
                <div className="relative">
                  <div className="flex items-center justify-between mb-4">
                    <span className="text-[10px] tracking-widest font-black uppercase bg-indigo-500/20 text-indigo-200 border border-indigo-400/20 px-3 py-1 rounded-full">
                      Analytics Meter
                    </span>
                    <TrendingUp className="h-5 w-5 text-emerald-400 animate-pulse" />
                  </div>

                  <h3 className="font-display font-black text-white text-base tracking-tight leading-snug">
                    Attendance Load Coefficient
                  </h3>
                  <p className="text-indigo-250 text-[11px] mt-1 leading-relaxed font-semibold">
                    Average registry performance metric computed for {selectedBatchId === "all" ? "the whole Academy" : "this Scheduled Slot"}.
                  </p>

                  <div className="my-6 text-center">
                    <span className="text-5xl font-display font-black tracking-tighter text-white block">
                      {presentPercentage}%
                    </span>
                    <span className="text-[9px] text-indigo-300 font-mono tracking-widest uppercase font-black mt-1 block">
                      PERFORMANCE FACTOR / LOAD
                    </span>
                  </div>

                  <div className="space-y-2 mt-4 text-xs font-semibold">
                    <div className="flex justify-between text-indigo-200">
                      <span>Mapped Active Segment</span>
                      <span>{filteredStudents.length} Students</span>
                    </div>
                    <div className="h-2 w-full bg-zinc-800 rounded-full overflow-hidden">
                      <div 
                        className="h-full bg-emerald-500 rounded-full transition-all duration-500"
                        style={{ width: `${presentPercentage}%` }}
                      ></div>
                    </div>
                  </div>

                  <div className="mt-5 border-t border-indigo-900/50 pt-4 text-[9px] text-zinc-400 leading-relaxed font-mono">
                    <span className="text-emerald-400 font-bold">CRITICAL NOTE:</span> Late records have a 0.5 grace margin weight applied inside general performance indexes.
                  </div>
                </div>
              </div>

              {/* Informational Guidelines card */}
              <div className="bg-white border border-zinc-150 rounded-2xl p-5 shadow-xs" id="att-rules-desk">
                <h4 className="font-display font-black text-zinc-950 text-sm mb-3 flex items-center gap-1.5">
                  <Sparkles className="h-4 w-4 text-indigo-650 animate-pulse" />
                  Registry Roster Standards
                </h4>
                
                <p className="text-zinc-500 text-xs leading-relaxed mb-4 font-semibold">
                  Authorized trainee attendance parameters for ICE Computer Chauri Chaura:
                </p>

                <ul className="space-y-3 text-xs text-zinc-700 font-bold" id="guidelines-points">
                  <li className="flex gap-2.5 items-start">
                    <span className="h-4.5 w-4.5 rounded bg-zinc-100 text-[10px] flex items-center justify-center shrink-0 border mt-0.5 text-zinc-900 font-black">1</span>
                    <p className="leading-snug">Continuous absence exceeding 3 consecutive sessions triggers temporary terminal locked state warnings.</p>
                  </li>
                  <li className="flex gap-2.5 items-start">
                    <span className="h-4.5 w-4.5 rounded bg-zinc-100 text-[10px] flex items-center justify-center shrink-0 border mt-0.5 text-zinc-900 font-black">2</span>
                    <p className="leading-snug">Check-In scans must be executed within 15 minutes of scheduled batch commencement to avoid 'Late' grading.</p>
                  </li>
                  <li className="flex gap-2.5 items-start">
                    <span className="h-4.5 w-4.5 rounded bg-zinc-100 text-[10px] flex items-center justify-center shrink-0 border mt-0.5 text-zinc-900 font-black">3</span>
                    <p className="leading-snug">Authorized lab technicians must approve biometric or single-manual status overrides after hours.</p>
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      )}
      </>
    )}

      {activeSubTab === 'qrPoster' && (
        /* Classroom Smart QR Attendance Poster mode */
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6" id="attendance-qr-poster-panel">
          
          {/* Glowing QR Poster Card on Left */}
          <div className="lg:col-span-2 bg-gradient-to-b from-zinc-900 via-zinc-950 to-indigo-950 text-white rounded-3xl p-8 border border-zinc-800 relative overflow-hidden flex flex-col items-center justify-center shadow-2xl min-h-[580px] text-center" id="qr-poster-glowbox">
            
            {/* Ambient cyber grids decoration */}
            <div className="absolute inset-0 bg-[linear-gradient(to_right,#18181b_1px,transparent_1px),linear-gradient(to_bottom,#18181b_1px,transparent_1px)] bg-[size:32px_32px] opacity-25"></div>
            <div className="absolute right-0 bottom-0 h-96 w-96 bg-indigo-500/10 rounded-full blur-3xl"></div>
            <div className="absolute left-10 top-10 h-72 w-72 bg-emerald-500/5 rounded-full blur-3xl"></div>
            
            <div className="relative w-full max-w-md space-y-6 flex flex-col items-center">
              
              {/* POS Status Badge */}
              <div className="bg-emerald-500/15 border border-emerald-500/30 rounded-full px-4 py-1.5 flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-emerald-400 animate-ping"></span>
                <span className="h-2 w-2 rounded-full bg-emerald-500 absolute"></span>
                <span className="text-[10px] font-mono tracking-widest font-black uppercase text-emerald-400">
                  🔴 LIVE ENTRY BEACON TRANSMITTING
                </span>
              </div>

              {/* Poster Title */}
              <div>
                <h3 className="text-3xl font-display font-black text-white tracking-tight flex items-center justify-center gap-2">
                  ICE Computer Center
                </h3>
                <p className="text-zinc-450 text-xs uppercase tracking-widest font-mono font-bold mt-1">
                  Chauri Chaura, Gorakhpur — System Portal Check-In
                </p>
              </div>

              {/* Beautiful Vector QR Layout */}
              <div className="relative bg-white/5 border border-white/10 rounded-2xl p-6 shadow-2xl mt-4 shrink-0 transition hover:border-indigo-500/40" id="qr-poster-display-deck">
                
                {/* Visual Target Corners */}
                <div className="absolute top-2 left-2 w-6 h-6 border-t-3 border-l-3 border-indigo-400 rounded-tl-md"></div>
                <div className="absolute top-2 right-2 w-6 h-6 border-t-3 border-r-3 border-indigo-400 rounded-tr-md"></div>
                <div className="absolute bottom-2 left-2 w-6 h-6 border-b-3 border-l-3 border-indigo-400 rounded-bl-md"></div>
                <div className="absolute bottom-2 right-2 w-6 h-6 border-b-3 border-r-3 border-indigo-400 rounded-br-md"></div>

                {/* Animated scanning laser guide line */}
                <div className="absolute left-3 right-3 h-0.5 bg-gradient-to-r from-transparent via-indigo-400 to-transparent shadow-glow shadow-indigo-400 animate-scan-laser top-4 z-10"></div>

                {/* Styled SVG QR Code Matrix representing ICE Computer */}
                <div className="bg-white p-3.5 rounded-xl block shadow-lg">
                  <svg id="svg-mock-qr-beacon" className="h-44 w-44 text-zinc-950" viewBox="0 0 100 100">
                    {/* Corner anchors */}
                    <rect x="0" y="0" width="25" height="25" fill="currentColor" />
                    <rect x="3" y="3" width="19" height="19" fill="white" />
                    <rect x="7" y="7" width="11" height="11" fill="currentColor" />

                    <rect x="75" y="0" width="25" height="25" fill="currentColor" />
                    <rect x="78" y="3" width="19" height="19" fill="white" />
                    <rect x="82" y="7" width="11" height="11" fill="currentColor" />

                    <rect x="0" y="75" width="25" height="25" fill="currentColor" />
                    <rect x="3" y="78" width="19" height="19" fill="white" />
                    <rect x="7" y="82" width="11" height="11" fill="currentColor" />

                    {/* Small anchor */}
                    <rect x="75" y="75" width="9" height="9" fill="currentColor" />
                    <rect x="77" y="77" width="5" height="5" fill="white" />
                    <rect x="79" y="79" width="1" height="1" fill="currentColor" />

                    {/* QR Matrix random microblocks representing ICE identifier */}
                    <rect x="35" y="5" width="5" height="5" fill="currentColor" />
                    <rect x="45" y="10" width="10" height="5" fill="currentColor" />
                    <rect x="60" y="5" width="5" height="15" fill="currentColor" />
                    <rect x="30" y="20" width="15" height="5" fill="currentColor" />
                    
                    <rect x="5" y="35" width="15" height="5" fill="currentColor" />
                    <rect x="15" y="45" width="5" height="10" fill="currentColor" />
                    <rect x="5" y="60" width="10" height="5" fill="currentColor" />

                    {/* Center high tech core logo placeholder */}
                    <rect x="42" y="42" width="16" height="16" fill="currentColor" rx="2" />
                    <text x="50" y="52" fill="white" fontSize="9" fontWeight="900" fontFamily="sans-serif" textAnchor="middle">ICE</text>

                    <rect x="45" y="30" width="5" height="5" fill="currentColor" />
                    <rect x="55" y="25" width="10" height="5" fill="currentColor" />

                    <rect x="30" y="65" width="20" height="5" fill="currentColor" />
                    <rect x="65" y="35" width="5" height="20" fill="currentColor" />
                    <rect x="70" y="60" width="15" height="5" fill="currentColor" />

                    <rect x="85" y="30" width="10" height="10" fill="currentColor" />
                    <rect x="90" y="45" width="5" height="15" fill="currentColor" />
                    <rect x="55" y="70" width="10" height="10" fill="currentColor" />
                    <rect x="35" y="85" width="5" height="10" fill="currentColor" />
                    <rect x="45" y="90" width="15" height="5" fill="currentColor" />
                    <rect x="65" y="85" width="15" height="5" fill="currentColor" />
                  </svg>
                </div>
              </div>

              {/* Rolling QR Code Token / Countdown */}
              <div className="flex items-center gap-6 mt-2 text-xs font-semibold" id="token-parameters">
                <div className="bg-zinc-900 border border-zinc-800 rounded-xl px-4 py-2 leading-none text-left min-w-[145px]">
                  <span className="text-[9px] text-zinc-500 uppercase block font-bold tracking-widest mb-1.5">System Token Key</span>
                  <span className="font-mono font-black text-indigo-400 text-xs">{qrToken}</span>
                </div>

                <div className="bg-zinc-900 border border-zinc-800 rounded-xl px-4 py-2 leading-none text-left min-w-[105px]">
                  <span className="text-[9px] text-zinc-500 uppercase block font-bold tracking-widest mb-1.5">Token Rotation</span>
                  <span className="font-mono text-zinc-300 font-black flex items-center gap-1 text-xs">
                    <RefreshCw className="h-3.5 w-3.5 text-indigo-400 animate-spin" />
                    {refreshSeconds}s remaining
                  </span>
                </div>
              </div>

              {/* Classroom Instructions */}
              <div className="text-zinc-400 text-xs leading-relaxed max-w-sm mt-2">
                <p className="font-medium text-zinc-300 flex items-center justify-center gap-1.5">
                  <Phone className="h-4 w-4 text-indigo-400" />
                  How to mark self-attendance:
                </p>
                <p className="mt-1 text-[11px] leading-snug">
                  Log in to your <strong>Trainee Digital Portal</strong> on your phone. Hit <strong>"Scan Academy QR"</strong> inside your self-attendance utility, and align with this display.
                </p>
              </div>

            </div>
          </div>

          {/* Real-time scan tracker log right side column */}
          <div className="space-y-6" id="live-checkin-feed-panel">
            
            {/* Live Ticking digital clock display (bento box style) */}
            <div className="bg-white border border-zinc-150 rounded-2xl p-5 shadow-xs flex items-center justify-between" id="clknposter">
              <div className="text-left leading-none">
                <span className="text-[9px] text-zinc-400 uppercase tracking-widest block font-black mb-1.5">Trainee Check-In Station</span>
                <span className="text-xl font-display font-black text-zinc-950 tracking-tight block">Terminal PC-CONSOLE</span>
              </div>

              <div className="bg-zinc-100 border border-zinc-200 rounded-xl px-3.5 py-2 leading-none text-right font-mono" id="real-digital-clock">
                <span className="text-[9px] text-zinc-400 font-bold block mb-1">LOCAL CLOCK IST</span>
                <span className="text-sm font-black text-indigo-650">{currentTime}</span>
              </div>
            </div>

            {/* Poster Batch Filter Option */}
            <div className="bg-white border border-zinc-150 rounded-2xl p-5 shadow-xs text-left" id="poster-batch-panel">
              <label className="block text-[11px] font-bold text-zinc-450 uppercase tracking-widest mb-2 leading-none">
                Target Active Hour Batch
              </label>
              <select
                id="poster-batch-selector"
                value={selectedBatchId}
                onChange={(e) => setSelectedBatchId(e.target.value)}
                className="w-full bg-zinc-50 border border-zinc-200 cursor-pointer font-bold focus:bg-white text-xs text-zinc-800 rounded-xl px-3 py-2.5 outline-none transition"
              >
                <option value="all">📅 All Batch Slots Display</option>
                {batches.map(b => (
                  <option key={b.id} value={b.id}>{b.name} ({b.timeSlot})</option>
                ))}
              </select>
            </div>

            {/* Live Scan Tracker Stream Log */}
            <div className="bg-white border border-zinc-150 rounded-2xl p-5 shadow-xs flex flex-col h-[380px] justify-between" id="live-scanned-ticker">
              <div className="space-y-3 flex flex-col h-full overflow-hidden">
                <div className="flex items-center justify-between border-b border-zinc-100 pb-2.5 shrink-0">
                  <div className="text-left">
                    <h4 className="font-display font-black text-zinc-950 text-xs uppercase tracking-wider flex items-center gap-1.5">
                      <Zap className="h-3.5 w-3.5 text-indigo-600 animate-bounce" />
                      Live Check-In Monitor
                    </h4>
                    <span className="text-[10px] text-zinc-400 block mt-0.5">Scans completed for {selectedDate}</span>
                  </div>
                  
                  <span className="bg-indigo-50 text-indigo-800 text-[10px] font-mono font-bold px-2 py-0.5 rounded-full">
                    {scannedThisDate.length} Checked In
                  </span>
                </div>

                {scannedThisDate.length === 0 ? (
                  <div className="flex-1 flex flex-col items-center justify-center text-center p-4" id="empty-scan-feed">
                    <Tv className="h-9 w-9 text-zinc-300 animate-pulse mb-3" />
                    <h5 className="text-[11px] font-bold text-zinc-500">Wait for scanner input stream</h5>
                    <p className="text-[9px] text-zinc-400 mt-1 max-w-[170px] leading-snug">
                      As students check-in using their phone scans, their logs will stream live on this monitor.
                    </p>
                  </div>
                ) : (
                  <div className="flex-1 overflow-y-auto space-y-2 pr-1.5" id="scan-scroller-active">
                    {scannedThisDate.map((scLog, i) => (
                      <div 
                        key={scLog.id || i} 
                        className="bg-zinc-50 border border-zinc-150 rounded-xl p-2.5 flex items-center justify-between gap-3 text-left hover:border-indigo-200 transition"
                      >
                        <div className="truncate leading-tight">
                          <p className="text-xs font-bold text-zinc-900 truncate">
                            {getStudentName(scLog.studentId)}
                          </p>
                          <div className="flex items-center gap-1 mt-1">
                            <span className="text-[8px] font-mono bg-zinc-200 font-bold px-1 rounded text-zinc-650">
                              {getStudentRoll(scLog.studentId)}
                            </span>
                            <span className="text-[8px] text-zinc-400 font-bold">
                              Slot: {getStudentBatch(scLog.studentId)}
                            </span>
                          </div>
                        </div>

                        <div className="shrink-0 text-right">
                          <span className="inline-flex items-center gap-1 text-[9px] font-bold bg-emerald-50 text-emerald-800 rounded px-1.5 py-0.5 border border-emerald-100">
                            <Check className="h-2.5 w-2.5 text-emerald-600" />
                            Present
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Notice guidelines under log */}
              <div className="border-t border-zinc-150 pt-2.5 shrink-0 text-[10px] text-zinc-450 leading-relaxed font-semibold italic text-center">
                System records sync is performed with central terminal servers instantly.
              </div>
            </div>

          </div>

        </div>
      )}

      {activeSubTab === 'monthlyReport' && (
        <div className="space-y-6 animate-fade-in text-left" id="monthly-report-panel">
          
          {/* Month Stats Overview Row */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4" id="monthly-stats-board">
            <div className="bg-emerald-50 border border-emerald-100/70 rounded-2xl p-4 flex items-center gap-4 transition shadow-3xs hover:shadow-2xs">
              <div className="h-10 w-10 rounded-xl bg-emerald-500 text-white flex items-center justify-center shrink-0 shadow-sm shadow-emerald-500/20">
                <CheckCircle className="h-5.5 w-5.5" />
              </div>
              <div className="text-left">
                <span className="text-[10px] uppercase font-mono font-black text-emerald-600 tracking-wider block">Average Presence (मासिक)</span>
                <span className="font-extrabold text-xl text-zinc-950 block mt-0.5">{monthlyReportStats.averageMonthPct}% Ratio</span>
              </div>
            </div>

            <div className="bg-indigo-50 border border-indigo-100 rounded-2xl p-4 flex items-center gap-4 transition shadow-3xs hover:shadow-2xs">
              <div className="h-10 w-10 rounded-xl bg-indigo-600 text-white flex items-center justify-center shrink-0 shadow-sm shadow-indigo-650/15">
                <Award className="h-5.5 w-5.5 text-amber-300" />
              </div>
              <div className="text-left truncate max-w-[180px]">
                <span className="text-[10px] uppercase font-mono font-black text-indigo-700 tracking-wider block">Star Trainee (सर्वश्रेष्ठ)</span>
                <span className="font-black text-sm text-zinc-950 block mt-0.5 truncate animate-pulse" title={monthlyReportStats.topAttendeeName}>
                  {monthlyReportStats.topAttendeeName}
                </span>
                <span className="text-[9px] text-zinc-450 block font-bold mt-0.5">({monthlyReportStats.topAttendeePct}% Presence)</span>
              </div>
            </div>

            <div className="bg-rose-50 border border-rose-100 rounded-2xl p-4 flex items-center gap-4 transition shadow-3xs hover:shadow-2xs">
              <div className="h-10 w-10 rounded-xl bg-rose-500 text-white flex items-center justify-center shrink-0">
                <XCircle className="h-5.5 w-5.5" />
              </div>
              <div className="text-left">
                <span className="text-[10px] uppercase font-mono font-black text-rose-700 tracking-wider block">Critical Attendance (अल्प)</span>
                <span className="font-black text-xl text-zinc-950 block mt-0.5">{monthlyReportStats.criticalCount} students</span>
                <span className="text-[9px] text-rose-500 block font-semibold mt-0.5">&lt;60% or unrecorded</span>
              </div>
            </div>

            <div className="bg-zinc-50 border border-zinc-200 rounded-2xl p-4 flex items-center gap-4 transition shadow-3xs hover:shadow-2xs">
              <div className="h-10 w-10 rounded-xl bg-zinc-900 border border-zinc-850 text-white flex items-center justify-center shrink-0">
                <Activity className="h-5.5 w-5.5 text-zinc-350 animate-pulse" />
              </div>
              <div className="text-left">
                <span className="text-[10px] uppercase font-mono font-black text-zinc-500 tracking-wider block">Total Ledger Entries (कुल)</span>
                <span className="font-black text-xl text-zinc-950 block mt-0.5">{monthlyReportStats.totalLogsCount} logs</span>
              </div>
            </div>
          </div>

          {/* Ledger Settings Control Panel */}
          <div className="bg-white border border-zinc-150 rounded-2xl p-5 shadow-xs grid grid-cols-1 md:grid-cols-4 gap-4 items-end" id="monthly-ledgers-header">
            <div>
              <label className="block text-[11px] font-bold text-zinc-450 uppercase tracking-widest mb-1.5 flex items-center gap-1.5 leading-none">
                <Calendar className="h-3.5 w-3.5 text-emerald-600" />
                Select Month / महीना चुनें
              </label>
              <input
                id="att-month-picker"
                type="month"
                value={selectedMonth}
                onChange={(e) => setSelectedMonth(e.target.value)}
                className="w-full bg-zinc-50 border border-zinc-200 hover:bg-zinc-100/30 font-semibold focus:bg-white text-xs text-zinc-800 rounded-xl px-3 py-2.5 outline-none transition focus:ring-1 focus:ring-indigo-500 cursor-pointer"
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold text-zinc-450 uppercase tracking-widest mb-1.5 flex items-center gap-1.5 leading-none">
                <Filter className="h-3.5 w-3.5 text-zinc-200" />
                Class Batch Slot / बैच
              </label>
              <select
                id="monthly-batch-select"
                value={selectedBatchId}
                onChange={(e) => setSelectedBatchId(e.target.value)}
                className="w-full bg-zinc-50 border border-zinc-200 hover:bg-zinc-100/35 font-semibold focus:bg-white text-xs text-zinc-800 rounded-xl px-3 py-2.5 outline-none transition focus:ring-1 focus:ring-indigo-500 cursor-pointer"
              >
                <option value="all">📅 All Batch Co-horts</option>
                {batches.map(b => (
                  <option key={b.id} value={b.id}>{b.name} ({b.timeSlot})</option>
                ))}
              </select>
            </div>

            <div className="md:col-span-2">
              <label className="block text-[11px] font-bold text-zinc-450 uppercase tracking-widest mb-1.5 flex items-center gap-1.5 leading-none">
                <Search className="h-3.5 w-3.5 text-zinc-450" />
                Filter Candidate / खोजें
              </label>
              <div className="relative">
                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-zinc-400" />
                <input
                  id="monthly-search-field"
                  type="text"
                  placeholder="Filter candidate by name or roll number..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full bg-zinc-50 border border-zinc-200 focus:bg-white text-xs text-zinc-800 rounded-xl pl-9.5 pr-4 py-2.5 outline-none transition focus:ring-1 focus:ring-indigo-500 font-semibold"
                />
              </div>
            </div>
          </div>

          {/* Master Spreadsheet Table */}
          <div className="bg-white border border-zinc-150 rounded-2xl overflow-hidden shadow-6xs" id="monthly-spreadsheet-card">
            <div className="border-b border-zinc-150 px-6 py-4 flex flex-col md:flex-row md:items-center justify-between gap-4 bg-zinc-50/50" id="mheader-meta">
              <div>
                <h3 className="font-display font-black text-zinc-950 text-base">Class Monthly Attendance Presentation Sheet</h3>
                <p className="text-[11px] text-zinc-450 font-semibold mt-0.5">
                  Complete day-by-day attendance status ledger for {selectedMonth} with summary calculations.
                </p>
              </div>

              {/* Legends */}
              <div className="flex flex-wrap items-center gap-3 text-[10px] font-bold font-mono">
                <div className="flex items-center gap-1.5">
                  <span className="w-5 h-5 bg-emerald-500 text-white rounded flex items-center justify-center text-[9px] font-black shadow-3xs">P</span>
                  <span className="text-zinc-650 flex items-center gap-1">Present <span className="text-[8px] text-zinc-400 font-normal">(अनुपस्थित नहीं)</span></span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="w-5 h-5 bg-amber-500 text-white rounded flex items-center justify-center text-[9px] font-black shadow-3xs">L</span>
                  <span className="text-zinc-650 flex items-center gap-1">Late <span className="text-[8px] text-zinc-400 font-normal">(विलंब)</span></span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="w-5 h-5 bg-rose-500 text-white rounded flex items-center justify-center text-[9px] font-black shadow-3xs">A</span>
                  <span className="text-zinc-650 flex items-center gap-1">Absent <span className="text-[8px] text-zinc-400 font-normal">(अनुपस्थित)</span></span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="w-5 h-5 bg-zinc-150 text-zinc-500 rounded flex items-center justify-center text-[9px] font-black shadow-3xs">C</span>
                  <span className="text-zinc-650 flex items-center gap-1">Closed <span className="text-[8px] text-zinc-400 font-normal">(छुट्टी/बंद)</span></span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="w-5 h-5 bg-zinc-50 border border-zinc-200 border-dashed rounded flex justify-center items-center text-[10px] text-zinc-350">-</span>
                  <span className="text-zinc-400">Unrecorded</span>
                </div>
              </div>
            </div>

            {monthlyReportStats.studentsStats.length === 0 ? (
              <div className="py-24 text-center px-4" id="monthly-empty">
                <Users className="h-12 w-12 text-zinc-300 mx-auto mb-4" />
                <h4 className="font-bold text-zinc-800 text-sm">No Active Students Logged for {selectedMonth}</h4>
                <p className="text-zinc-500 text-xs mt-1 max-w-xs mx-auto font-semibold">
                  Select a different month or batch to render the presentation grid sheet.
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto" id="spreadsheet-scroller-box">
                {/* Custom sticky table layout */}
                <table className="w-full text-left border-collapse min-w-[1200px]" id="attendance-monthly-matrix">
                  <thead>
                    <tr className="bg-zinc-50/70 border-b border-zinc-150 text-[10px] font-bold text-zinc-400 uppercase tracking-widest font-mono">
                      {/* Sticky Student Profile Header */}
                      <th className="py-3 px-4 sticky left-0 bg-zinc-50 z-20 shadow-[2px_0_5px_-2px_rgba(0,0,0,0.1)] border-r border-zinc-150 w-[210px]">
                        Trainee Profile / रोल & नाम
                      </th>
                      
                      {/* Metric summary headers */}
                      <th className="py-3 px-3 text-center border-r border-zinc-150 w-[70px]">Present</th>
                      <th className="py-3 px-3 text-center border-r border-zinc-150 w-[60px]">Late</th>
                      <th className="py-3 px-3 text-center border-r border-zinc-150 w-[60px]">Absent</th>
                      <th className="py-3 px-4 text-center border-r border-zinc-200 w-[85px]">Percentage</th>
                      
                      {/* Individual Day columns */}
                      {daysArray.map(day => {
                        const dateStr = `${selectedMonth}-${String(day).padStart(2, '0')}`;
                        const isDateClosed = closedDates.includes(dateStr);
                        return (
                          <th 
                            key={day} 
                            className={`py-3 px-1 text-center font-bold text-zinc-500 w-[35px] hover:bg-zinc-100/50 transition ${
                              isDateClosed ? 'bg-rose-50 text-rose-600 border border-dashed border-rose-200/40 rounded-t-lg' : ''
                            }`}
                            title={isDateClosed ? `Closed / छुट्टी (Day ${day})` : `Day ${day}`}
                          >
                            {day}
                          </th>
                        );
                      })}
                    </tr>
                  </thead>
                  
                  <tbody className="divide-y divide-zinc-100 text-xs">
                    {monthlyReportStats.studentsStats.map(({ student, present, late, absent, logged, ratio, dailyMap }) => {
                      
                      // Custom color mapping based on attendance percentage
                      let colorClass = "bg-rose-50 text-rose-700 border-rose-100";
                      let ratingLabel = "Poor";
                      if (ratio >= 85) {
                        colorClass = "bg-emerald-50 text-emerald-800 border-emerald-100";
                        ratingLabel = "Excellent";
                      } else if (ratio >= 70) {
                        colorClass = "bg-indigo-50 text-indigo-700 border-indigo-150";
                        ratingLabel = "Good";
                      } else if (ratio >= 50) {
                        colorClass = "bg-amber-50 text-amber-700 border-amber-100";
                        ratingLabel = "Average";
                      }

                      return (
                        <tr key={student.id} className="hover:bg-zinc-50/35 transition align-middle">
                          
                          {/* Sticky columns student name Card */}
                          <td className="py-3 px-4 sticky left-0 bg-white hover:bg-zinc-50/95 transition border-r border-zinc-150 shadow-[2px_0_5px_-2px_rgba(0,0,0,0.1)] z-10">
                            <div>
                              <p className="font-extrabold text-zinc-950 text-xs leading-tight tracking-tight">{student.name}</p>
                              <div className="flex items-center gap-1.5 mt-1">
                                <span className="text-[9px] font-mono font-bold bg-zinc-100 text-zinc-650 px-1 py-0.2 rounded">
                                  {student.rollNo}
                                </span>
                                {student.pcNumber && (
                                  <span className="text-[8px] bg-indigo-50 text-indigo-700 font-extrabold px-1 rounded-sm">
                                    PC#{student.pcNumber}
                                  </span>
                                )}
                              </div>
                            </div>
                          </td>

                          {/* Quick summary numbers */}
                          <td className="py-3.5 px-3 text-center font-extrabold text-emerald-650 border-r border-zinc-150 font-mono">
                            {present}
                          </td>
                          <td className="py-3.5 px-3 text-center font-bold text-amber-600 border-r border-zinc-150 font-mono">
                            {late}
                          </td>
                          <td className="py-3.5 px-3 text-center font-bold text-rose-500 border-r border-zinc-150 font-mono">
                            {absent}
                          </td>
                          <td className="py-3.5 px-4 text-center border-r border-zinc-200">
                            <div className={`px-2 py-1 rounded-md border text-[10px] font-black font-mono leading-none ${colorClass}`} title={`${ratingLabel} attendance score`}>
                              {ratio}%
                            </div>
                          </td>

                          {/* Day Column Badges rendering daily states */}
                          {daysArray.map(day => {
                            const status = dailyMap[day];
                            const dateStr = `${selectedMonth}-${String(day).padStart(2, '0')}`;
                            const isDateClosed = closedDates.includes(dateStr);
                            
                            return (
                              <td key={day} className={`py-3.5 px-0.5 text-center align-middle ${isDateClosed ? 'bg-zinc-50/40' : ''}`}>
                                {isDateClosed ? (
                                  <span 
                                    className="w-5 h-5 flex items-center justify-center bg-zinc-150 text-zinc-500 font-black text-[9px] rounded-md mx-auto cursor-default transition shadow-3xs"
                                    title="Center Closed / आज सेंटर बंद (छुट्टी) घोषित था"
                                  >
                                    C
                                  </span>
                                ) : status === 'Present' ? (
                                  <span 
                                    className="w-6 h-6 flex items-center justify-center bg-emerald-500 hover:bg-emerald-600 font-black text-[9px] text-white rounded-md mx-auto transition-all shadow-3xs cursor-default"
                                    title={`${student.name} was Present on Day ${day}`}
                                  >
                                    P
                                  </span>
                                ) : status === 'Late' ? (
                                  <span 
                                    className="w-6 h-6 flex items-center justify-center bg-amber-500 hover:bg-amber-600 font-bold text-[9px] text-white rounded-md mx-auto transition-all shadow-3xs cursor-default"
                                    title={`${student.name} was Late on Day ${day}`}
                                  >
                                    L
                                  </span>
                                ) : status === 'Absent' ? (
                                  <span 
                                    className="w-6 h-6 flex items-center justify-center bg-rose-500 hover:bg-rose-600 font-black text-[9px] text-white rounded-md mx-auto transition-all shadow-3xs cursor-default"
                                    title={`${student.name} was Absent on Day ${day}`}
                                  >
                                    A
                                  </span>
                                ) : (
                                  <span 
                                    className="w-5 h-5 flex items-center justify-center bg-zinc-50 border border-zinc-100 border-dashed text-zinc-300 font-semibold text-[10px] rounded mx-auto cursor-default"
                                    title="Unrecorded lecture"
                                  >
                                    -
                                  </span>
                                )}
                              </td>
                            );
                          })}

                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
            
            <div className="bg-zinc-50/50 p-4 border-t border-zinc-150 flex flex-col md:flex-row justify-between items-center gap-3.5 shadow-3xs" id="monthly-guide-tip">
              <div className="flex items-center gap-2 text-[11px] text-zinc-500 font-bold leading-none">
                <Sparkles className="h-4 w-4 text-emerald-500 shrink-0" />
                <span>
                  <strong>Tip:</strong> Press <code>Ctrl + P</code> on your keyboard to instantly export or print this monthly ledger sheet for your academy records.
                </span>
              </div>
              <div className="text-[10px] text-zinc-400 font-mono tracking-wider font-extrabold uppercase">
                ICE LEDGER ENGINE v2.0
              </div>
            </div>
          </div>

        </div>
      )}

    </div>
  );
}
