import React, { useState } from "react";
import { 
  Briefcase, 
  IndianRupee, 
  Plus, 
  Search, 
  Calendar, 
  CheckCircle,
  Clock,
  Printer,
  Trash2,
  FileSpreadsheet,
  Building,
  UserCheck,
  Users,
  GraduationCap,
  Sparkles,
  Phone,
  Bookmark,
  ChevronRight,
  Edit2
} from "lucide-react";
import { SalaryRecord, Teacher } from "../types";

interface SalaryManagerProps {
  salaries: SalaryRecord[];
  teachers: Teacher[];
  onCreateSalary: (salary: { staffName: string; role: string; amount: number; month: string; paymentMode: 'Cash' | 'Online' | 'Bank Transfer'; status: 'Paid' | 'Pending'; remarks?: string }) => void;
  onUpdateSalary: (id: string, salary: Partial<SalaryRecord>) => void;
  onDeleteSalary: (id: string) => void;
  onCreateTeacher: (teacher: { name: string; role: string; phone: string; qualification: string; monthlySalary: number; status: 'Active' | 'Inactive' }) => void;
  onUpdateTeacher: (id: string, teacher: Partial<Teacher>) => void;
  onDeleteTeacher: (id: string) => void;
}

export default function SalaryManager({
  salaries,
  teachers = [],
  onCreateSalary,
  onUpdateSalary,
  onDeleteSalary,
  onCreateTeacher,
  onUpdateTeacher,
  onDeleteTeacher
}: SalaryManagerProps) {
  const [activeSubTab, setActiveSubTab] = useState<'payroll' | 'teachers'>('payroll');
  const [searchTerm, setSearchTerm] = useState("");
  const [teacherSearchTerm, setTeacherSearchTerm] = useState("");
  const [selectedMonthFilter, setSelectedMonthFilter] = useState("all");
  
  // New salary form states
  const [staffName, setStaffName] = useState("");
  const [role, setRole] = useState("Trainer / Instructor");
  const [amount, setAmount] = useState("");
  const [month, setMonth] = useState("June 2026");
  const [paymentMode, setPaymentMode] = useState<'Cash' | 'Online' | 'Bank Transfer'>('Cash');
  const [status, setStatus] = useState<'Paid' | 'Pending'>('Paid');
  const [remarks, setRemarks] = useState("");

  // New/Editing Teacher form states
  const [showTeacherForm, setShowTeacherForm] = useState(false);
  const [editingTeacher, setEditingTeacher] = useState<Teacher | null>(null);
  
  const [tName, setTName] = useState("");
  const [tRole, setTRole] = useState("");
  const [tPhone, setTPhone] = useState("");
  const [tQual, setTQual] = useState("");
  const [tSalary, setTSalary] = useState("");
  const [tStatus, setTStatus] = useState<'Active' | 'Inactive'>('Active');

  // Printable slip state
  const [printSlip, setPrintSlip] = useState<SalaryRecord | null>(null);

  // Common prefilled staff fallback presets in case list is empty
  const PREFILLED_STAFFS = [
    { name: "Mr. Rajeev Sharma", role: "Senior IT Instructor" },
    { name: "Mrs. Priya Patel", role: "Office Coordinator" },
    { name: "Mr. Aditya Sen", role: "Tally & Accounts Teacher" },
    { name: "Mr. Balram Sharma", role: "Director & General Lead" },
  ];

  const handleApplyStaff = (staff: { name: string; role: string; monthlySalary?: number }) => {
    setStaffName(staff.name);
    setRole(staff.role);
    if (staff.monthlySalary) {
      setAmount(String(staff.monthlySalary));
    } else {
      // Approximate defaults
      if (staff.name.includes("Rajeev")) setAmount("18000");
      else if (staff.name.includes("Priya")) setAmount("15000");
      else if (staff.name.includes("Aditya")) setAmount("16000");
      else if (staff.name.includes("Balram")) setAmount("25000");
      else setAmount("12000");
    }
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!staffName || !amount) return;

    onCreateSalary({
      staffName,
      role,
      amount: Number(amount),
      month,
      paymentMode,
      status,
      remarks
    });

    // Reset Form
    setStaffName("");
    setRole("Trainer / Instructor");
    setAmount("");
    setRemarks("");
  };

  const handleTeacherSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!tName || !tRole) return;

    const teacherData = {
      name: tName,
      role: tRole,
      phone: tPhone,
      qualification: tQual,
      monthlySalary: Number(tSalary) || 0,
      status: tStatus
    };

    if (editingTeacher) {
      onUpdateTeacher(editingTeacher.id, teacherData);
      setEditingTeacher(null);
    } else {
      onCreateTeacher(teacherData);
    }

    // Reset Form
    setTName("");
    setTRole("");
    setTPhone("");
    setTQual("");
    setTSalary("");
    setTStatus('Active');
    setShowTeacherForm(false);
  };

  const handleStartEditTeacher = (teacher: Teacher) => {
    setEditingTeacher(teacher);
    setTName(teacher.name);
    setTRole(teacher.role);
    setTPhone(teacher.phone);
    setTQual(teacher.qualification);
    setTSalary(String(teacher.monthlySalary));
    setTStatus(teacher.status);
    setShowTeacherForm(true);
  };

  const handleCancelEditTeacher = () => {
    setEditingTeacher(null);
    setTName("");
    setTRole("");
    setTPhone("");
    setTQual("");
    setTSalary("");
    setTStatus('Active');
    setShowTeacherForm(false);
  };

  // Filter salaries list
  const filteredSalaries = salaries.filter(s => {
    const matchesSearch = s.staffName.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          s.role.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          s.month.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesMonth = selectedMonthFilter === "all" || s.month === selectedMonthFilter;
    return matchesSearch && matchesMonth;
  });

  // Filter teachers list
  const filteredTeachers = teachers.filter(t => {
    return t.name.toLowerCase().includes(teacherSearchTerm.toLowerCase()) ||
           t.role.toLowerCase().includes(teacherSearchTerm.toLowerCase()) ||
           t.qualification.toLowerCase().includes(teacherSearchTerm.toLowerCase());
  });

  // Calculate distinct months for filter dropdown
  const monthsList = Array.from(new Set(salaries.map(s => s.month)));

  // Core metrics for salaries
  const totalPayroll = filteredSalaries.reduce((sum, s) => sum + s.amount, 0);
  const paidTotal = filteredSalaries.filter(s => s.status === 'Paid').reduce((sum, s) => sum + s.amount, 0);
  const pendingTotal = filteredSalaries.filter(s => s.status === 'Pending').reduce((sum, s) => sum + s.amount, 0);

  return (
    <div className="space-y-8 animate-fade-in pb-12" id="salary-module-container">
      
      {/* Header Info */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between border-b border-zinc-150 pb-6 gap-6">
        <div>
          <h2 className="text-3xl font-display font-black text-zinc-950 tracking-tight flex items-center gap-2.5">
            <Briefcase className="h-8 w-8 text-indigo-650" />
            Staff Salary & Teachers Ledger
          </h2>
          <p className="text-xs text-zinc-550 mt-1">
            Register teachers and faculty, track monthly trainer stipends, and draft printable salary vouchers.
          </p>
        </div>

        {/* Custom Nested Sub-Tabs Switchers */}
        <div className="flex bg-zinc-100 p-1 rounded-xl border border-zinc-200 shrink-0" id="faculty-ledger-subtabs">
          <button
            id="btn-subtab-payroll"
            type="button"
            onClick={() => {
              setActiveSubTab('payroll');
              setEditingTeacher(null);
            }}
            className={`px-4 py-2 text-xs font-bold transition flex items-center gap-2 rounded-lg cursor-pointer ${
              activeSubTab === 'payroll'
                ? "bg-white text-zinc-950 shadow-xs font-black"
                : "text-zinc-550 hover:text-zinc-800"
            }`}
          >
            <IndianRupee className="h-3.5 w-3.5 text-indigo-650" />
            Payroll Ledger
          </button>
          <button
            id="btn-subtab-teachers"
            type="button"
            onClick={() => {
              setActiveSubTab('teachers');
              setEditingTeacher(null);
            }}
            className={`px-4 py-2 text-xs font-bold transition flex items-center gap-2 rounded-lg cursor-pointer ${
              activeSubTab === 'teachers'
                ? "bg-white text-zinc-950 shadow-xs font-black"
                : "text-zinc-555 hover:text-zinc-805"
            }`}
          >
            <Users className="h-3.5 w-3.5 text-indigo-650" />
            Teachers Directory ({teachers.length})
          </button>
        </div>
      </div>

      {activeSubTab === 'teachers' && (
        /* RENDER TEACHERS REGISTRY */
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 align-stretch font-sans animate-fade-in" id="teachers-registry-layout">
          
          {/* Left Columns: Teachers Directory list */}
          <div className="lg:col-span-2 space-y-4">
            <div className="bg-white border border-zinc-150 rounded-2xl p-5 shadow-4xs">
              
              {/* Directory Filter Panel */}
              <div className="flex flex-col sm:flex-row gap-3 items-stretch justify-between mb-4 pb-4 border-b border-zinc-100" id="teachers-search-panel">
                <div>
                  <h3 className="font-sans font-bold text-zinc-950 text-sm flex items-center gap-1.5">
                    <GraduationCap className="h-4.5 w-4.5 text-indigo-650" />
                    Faculty & Trainer Roster List
                  </h3>
                  <p className="text-[10px] text-zinc-500 mt-0.5">Profiles with contact numbers, course specifications, and contract terms</p>
                </div>

                <div className="relative flex-1 sm:max-w-xs">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-400" />
                  <input
                    id="teachers-ledger-search"
                    type="text"
                    placeholder="Search by name or course..."
                    value={teacherSearchTerm}
                    onChange={(e) => setTeacherSearchTerm(e.target.value)}
                    className="w-full bg-zinc-50 border border-zinc-200.5 rounded-xl pl-9 pr-3 py-1.5 text-xs text-zinc-800 transition focus:bg-white focus:outline-none"
                  />
                </div>
              </div>

              {/* Teachers grid/list card view */}
              {filteredTeachers.length === 0 ? (
                <div className="text-center py-16 text-zinc-400 text-xs">
                  <Users className="h-8 w-8 text-zinc-350 mx-auto mb-2" />
                  No teacher profile records returned. Create one in the panel!
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-2 2xl:grid-cols-3 gap-3.5 animate-fade-in" id="teachers-grid-cards">
                  {filteredTeachers.map(teacher => (
                    <div 
                      key={teacher.id} 
                      className={`border p-4 rounded-2xl relative flex flex-col justify-between transition gap-4 ${
                        teacher.status === 'Inactive' 
                          ? 'bg-zinc-50/50 border-zinc-155 opacity-70' 
                          : 'bg-white border-zinc-200 hover:border-zinc-350 hover:shadow-2xs'
                      }`}
                    >
                      <div>
                        {/* Top layout */}
                        <div className="flex justify-between items-start gap-1">
                          <div className="flex-1 min-w-0">
                            <h4 className="font-bold text-zinc-950 text-sm flex items-center gap-1.5 truncate">
                              {teacher.name}
                              {teacher.status === 'Active' && (
                                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 inline-block shrink-0 animate-pulse" title="Active Staff" />
                              )}
                            </h4>
                            <p className="text-[10px] text-indigo-750 font-extrabold uppercase tracking-wider mt-0.5 truncate">{teacher.role}</p>
                          </div>
                          
                          <span className={`text-[8px] uppercase tracking-widest font-black px-2 py-0.5 rounded shrink-0 ${
                            teacher.status === 'Active' 
                              ? 'bg-emerald-50 text-emerald-800 border border-emerald-100' 
                              : 'bg-zinc-100 text-zinc-650'
                          }`}>
                            {teacher.status}
                          </span>
                        </div>

                        {/* Middle specification specs */}
                        <div className="mt-4 space-y-1.5 text-[11px] font-semibold text-zinc-650 font-mono">
                          <p className="flex items-center gap-1.5">
                            <Bookmark className="h-3.5 w-3.5 text-indigo-400 shrink-0" />
                            <span className="font-sans text-zinc-450">Qualify:</span> {teacher.qualification || "MCA Prime"}
                          </p>
                          
                          {teacher.phone && (
                            <p className="flex items-center gap-1.5">
                              <Phone className="h-3.5 w-3.5 text-indigo-400 shrink-0" />
                              <span className="font-sans text-zinc-450">Contact:</span> {teacher.phone}
                            </p>
                          )}

                          <p className="flex items-center gap-1.5 text-zinc-900 border-t border-dashed border-zinc-100 pt-1.5 font-sans">
                            <IndianRupee className="h-3.5 w-3.5 text-emerald-500 shrink-0" />
                            <span className="font-sans text-zinc-450">Salary Contract:</span> 
                            <span className="font-black text-zinc-950 text-xs text-zinc-950">₹{teacher.monthlySalary.toLocaleString()}</span>
                          </p>
                        </div>
                      </div>

                      {/* Control buttons footer */}
                      <div className="border-t border-zinc-100 pt-3 flex justify-between items-center text-xs mt-1">
                        <button
                          type="button"
                          id={`btn-disburse-link-${teacher.id}`}
                          onClick={() => {
                            setActiveSubTab('payroll');
                            handleApplyStaff({ name: teacher.name, role: teacher.role, monthlySalary: teacher.monthlySalary });
                          }}
                          className="text-indigo-650 hover:text-indigo-850 font-black text-[10px] flex items-center gap-1.5 cursor-pointer transition hover:underline bg-indigo-50/50 px-2.5 py-1.5 rounded-lg border border-indigo-100"
                        >
                          Disburse Stipend
                          <ChevronRight className="h-3 w-3" />
                        </button>

                        <div className="flex gap-1.5">
                          <button
                            type="button"
                            id={`btn-edit-teacher-${teacher.id}`}
                            onClick={() => handleStartEditTeacher(teacher)}
                            className="p-1.5 px-2 text-zinc-550 hover:text-indigo-650 transition border rounded-lg border-zinc-200 hover:bg-zinc-100 cursor-pointer flex items-center"
                            title="Edit teacher settings"
                          >
                            <Edit2 className="h-3 w-3" />
                          </button>
                          
                          <button
                            type="button"
                            id={`btn-delete-teacher-${teacher.id}`}
                            onClick={() => {
                              if (confirm(`Do you want to delete ${teacher.name}'s profile?`)) {
                                onDeleteTeacher(teacher.id);
                              }
                            }}
                            className="flex items-center gap-1 p-1 px-2.5 text-zinc-500 hover:text-red-700 hover:bg-red-50 hover:border-red-200 transition border rounded-lg border-zinc-200 cursor-pointer text-[10px] font-bold shadow-4xs"
                            title="Remove profile"
                          >
                            <Trash2 className="h-3 w-3 text-red-500" />
                            Remove
                          </button>
                        </div>
                      </div>

                    </div>
                  ))}
                </div>
              )}

            </div>
          </div>

          {/* Right Column: Register/Edit panel */}
          <div className="lg:col-span-1 space-y-4">
            <div className="bg-white border border-zinc-150 rounded-2xl p-5 shadow-xs" id="register-teacher-panel">
              <h3 className="font-display font-bold text-zinc-950 text-sm mb-4 flex items-center gap-1.5 border-b border-zinc-100 pb-2">
                <Plus className="h-4 w-4 text-indigo-650" />
                {editingTeacher ? "Edit Teacher Ledger" : "Add Faculty Specialist"}
              </h3>

              <form onSubmit={handleTeacherSubmit} className="space-y-4">
                
                <div>
                  <label className="block text-[10px] font-bold text-zinc-445 uppercase tracking-widest mb-1">
                    Teacher / Lecturer Full Name
                  </label>
                  <input
                    id="teacher-form-name"
                    type="text"
                    required
                    placeholder="e.g. Mr. Alok Upadhyay"
                    value={tName}
                    onChange={(e) => setTName(e.target.value)}
                    className="w-full bg-zinc-50 border border-zinc-200 rounded-xl px-3 py-2 text-xs font-semibold text-zinc-805 focus:outline-none focus:ring-1 focus:ring-indigo-500 focus:bg-white"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-zinc-445 uppercase tracking-widest mb-1">
                    Specialist Role / Designation
                  </label>
                  <input
                    id="teacher-form-role"
                    type="text"
                    required
                    placeholder="e.g. Lead Core IT Instructor"
                    value={tRole}
                    onChange={(e) => setTRole(e.target.value)}
                    className="w-full bg-zinc-50 border border-zinc-200 rounded-xl px-3 py-2 text-xs font-semibold text-zinc-805 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-zinc-445 uppercase tracking-widest mb-1">
                    Mobile Phone Number (10 Digit)
                  </label>
                  <input
                    id="teacher-form-phone"
                    type="tel"
                    pattern="[0-9]{10}"
                    maxLength={10}
                    placeholder="e.g. 9835401201"
                    value={tPhone}
                    onChange={(e) => setTPhone(e.target.value)}
                    className="w-full bg-zinc-50 border border-zinc-200.5 rounded-xl px-3 py-2 text-xs font-semibold text-zinc-805"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-zinc-445 uppercase tracking-widest mb-1">
                    Educational Qualifications
                  </label>
                  <input
                    id="teacher-form-qualification"
                    type="text"
                    placeholder="e.g. B.Tech CS, MCA Prime"
                    value={tQual}
                    onChange={(e) => setTQual(e.target.value)}
                    className="w-full bg-zinc-50 border border-zinc-200.5 rounded-xl px-3 py-2 text-xs text-zinc-700 font-semibold focus:outline-none"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[10px] font-bold text-zinc-445 uppercase tracking-widest mb-1">
                      Monthly Salary (₹)
                    </label>
                    <input
                      id="teacher-form-salary"
                      type="number"
                      required
                      placeholder="e.g. 18000"
                      value={tSalary}
                      onChange={(e) => setTSalary(e.target.value)}
                      className="w-full bg-zinc-50 border border-zinc-200.5 rounded-xl px-3 py-2 text-xs font-black font-mono text-zinc-900 focus:outline-none focus:bg-white text-center"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-zinc-445 uppercase tracking-widest mb-1 font-sans">
                      Faculty Status
                    </label>
                    <select
                      id="teacher-form-status"
                      value={tStatus}
                      onChange={(e) => setTStatus(e.target.value as 'Active' | 'Inactive')}
                      className="w-full bg-zinc-50 border border-zinc-200 rounded-xl px-3 py-2 text-xs text-zinc-800 font-bold focus:outline-none"
                    >
                      <option value="Active">Active</option>
                      <option value="Inactive">Inactive</option>
                    </select>
                  </div>
                </div>

                <div className="flex gap-2 justify-end border-t border-zinc-100 pt-4 mt-2">
                  {editingTeacher && (
                    <button
                      id="btn-teacher-cancel"
                      type="button"
                      onClick={handleCancelEditTeacher}
                      className="bg-zinc-100 hover:bg-zinc-200 text-zinc-700 px-4 py-2.5 text-xs font-bold rounded-xl transition"
                    >
                      Cancel
                    </button>
                  )}
                  <button
                    id="btn-teacher-submit"
                    type="submit"
                    className="bg-indigo-650 hover:bg-indigo-700 text-white font-bold text-xs py-2.5 px-5 rounded-xl shadow-xs cursor-pointer flex items-center gap-1.5 transition active:scale-98"
                  >
                    {editingTeacher ? "Apply Contract Update" : "Save Teacher Entry"}
                    <Sparkles className="h-3.5 w-3.5 text-yellow-300" />
                  </button>
                </div>

              </form>
            </div>
            
            {/* Memo tips panel */}
            <div className="bg-gradient-to-tr from-indigo-50 to-zinc-50 border border-indigo-100/40 p-4.5 rounded-2xl">
              <h4 className="text-[11px] font-black uppercase text-indigo-950 tracking-wider mb-1 flex items-center gap-1">
                <Sparkles className="h-3.5 w-3.5 text-indigo-500" />
                Administrative Assistant Memo
              </h4>
              <p className="text-[10px] text-zinc-650 leading-relaxed font-semibold">
                Add computer course lecturers here first. After they are registered on the directory, their profiles can be instantly referenced when computing monthly stipend ledger slips on the Salaries tab!
              </p>
            </div>
          </div>

        </div>
      )}

      {activeSubTab === 'payroll' && (
        <div className="space-y-8 animate-fade-in">
          {/* Financial Metrics Row */}
          <div className="flex flex-wrap items-center gap-4 text-xs font-semibold" id="salary-financial-widgets">
          <div className="bg-zinc-100 hover:bg-zinc-150/40 p-4 rounded-2xl border border-zinc-200.5 flex flex-col justify-between text-left">
            <span className="text-zinc-500 uppercase tracking-wider text-[9px] font-bold">Total Disbursed Payroll</span>
            <strong className="text-zinc-950 font-black font-mono text-lg block mt-1">
              ₹{totalPayroll.toLocaleString("en-IN")}
            </strong>
          </div>

          <div className="bg-emerald-50 p-4 rounded-2xl border border-emerald-100 flex flex-col justify-between text-left">
            <span className="text-emerald-600 uppercase tracking-wider text-[9px] font-bold">Paid Stipends Amount</span>
            <strong className="text-emerald-700 font-black font-mono text-lg block mt-1">
              ₹{paidTotal.toLocaleString("en-IN")}
            </strong>
          </div>

          <div className="bg-amber-50 p-4 rounded-2xl border border-amber-100 flex flex-col justify-between text-left">
            <span className="text-amber-600 uppercase tracking-wider text-[9px] font-bold">Unpaid Dues Booked</span>
            <strong className="text-amber-700 font-black font-mono text-lg block mt-1">
              ₹{pendingTotal.toLocaleString("en-IN")}
            </strong>
          </div>
        </div>

      {/* Main Split Interface */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8" id="salary-split-grid">
        
        {/* Left column: Salary entries roster checklist */}
        <div className="lg:col-span-2 space-y-8">
          
          <div className="bg-white border border-zinc-150 rounded-2xl p-6 shadow-xs" id="salary-ledger-card">
            
            <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-5 border-b border-zinc-100 mb-6 gap-3">
              <div>
                <h3 className="font-display font-bold text-zinc-950 text-lg">Disbursement History</h3>
                <p className="text-xs text-zinc-500 mt-0.5">Summary of faculty slip payments organized by monthly cohorts.</p>
              </div>

              {/* Filtering Controls */}
              <div className="flex flex-wrap gap-2.5 items-center w-full sm:max-w-md justify-end">
                <select
                  id="salary-month-filter"
                  value={selectedMonthFilter}
                  onChange={(e) => setSelectedMonthFilter(e.target.value)}
                  className="bg-zinc-50 border border-zinc-200.5 rounded-xl text-xs py-2 px-3 font-semibold text-zinc-850 focus:outline-none"
                >
                  <option value="all">All Months</option>
                  {monthsList.map(m => (
                    <option key={m} value={m}>{m}</option>
                  ))}
                </select>

                <div className="relative flex-1 sm:max-w-xs">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-400" />
                  <input
                    id="salary-ledger-search"
                    type="text"
                    placeholder="Search by instructor name..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full bg-zinc-50 border border-zinc-200.5 rounded-xl pl-9 pr-3 py-2 text-xs text-zinc-800 transition focus:bg-white focus:outline-none"
                  />
                </div>
              </div>
            </div>

            {/* Salary Roster Table */}
            {filteredSalaries.length === 0 ? (
              <div className="text-center py-12 text-zinc-400 text-xs font-semibold">
                No salary disbursement logs returned for this filter.
              </div>
            ) : (
              <div className="overflow-x-auto" id="salary-rows-scroll">
                <table className="w-full text-left text-xs" id="salary-data-table">
                  <thead>
                    <tr className="border-b border-zinc-150 font-bold text-zinc-455 uppercase tracking-widest bg-zinc-50/50">
                      <th className="py-3 px-4">Faculty Member</th>
                      <th className="py-3 px-4">Target Period</th>
                      <th className="py-3 px-4">Stipend Amount</th>
                      <th className="py-3 px-4">Channel Mode</th>
                      <th className="py-3 px-4">Status</th>
                      <th className="py-3 px-4 text-right">Receipt Voucher</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-zinc-100 font-semibold text-zinc-700">
                    {filteredSalaries.map(salary => (
                      <tr key={salary.id} className="hover:bg-zinc-50/70 transition duration-100">
                        <td className="py-3.5 px-4">
                          <div>
                            <p className="font-bold text-zinc-950 text-sm">{salary.staffName}</p>
                            <p className="text-[10px] text-zinc-405 font-medium mt-0.5">{salary.role}</p>
                          </div>
                        </td>
                        <td className="py-3.5 px-4 font-mono text-zinc-650">{salary.month}</td>
                        <td className="py-3.5 px-4 text-zinc-950 font-bold font-mono text-sm leading-normal">
                          ₹{salary.amount.toLocaleString('en-IN')}
                        </td>
                        <td className="py-3.5 px-4">
                          <span className="text-[10px] font-mono font-bold bg-zinc-100 px-2 py-0.5 rounded uppercase">
                            {salary.paymentMode}
                          </span>
                        </td>
                        <td className="py-3.5 px-4">
                          {salary.status === 'Paid' ? (
                            <button
                              id={`status-toggle-paid-${salary.id}`}
                              onClick={() => onUpdateSalary(salary.id, { status: 'Pending' })}
                              className="inline-flex items-center gap-1 text-[10px] uppercase font-black bg-emerald-50 text-emerald-800 border border-emerald-200 px-2.5 py-1 rounded-full cursor-pointer hover:bg-emerald-100 transition"
                              title="Click to mark as Pending"
                            >
                              <span className="h-1.5 w-1.5 bg-emerald-500 rounded-full animate-pulse" />
                              Disbursed
                            </button>
                          ) : (
                            <button
                              id={`status-toggle-pending-${salary.id}`}
                              onClick={() => onUpdateSalary(salary.id, { status: 'Paid', paymentDate: new Date().toISOString().split("T")[0] })}
                              className="inline-flex items-center gap-1 text-[10px] uppercase font-black bg-amber-50 text-amber-800 border border-amber-200 px-2.5 py-1 rounded-full cursor-pointer hover:bg-amber-100 transition"
                              title="Click to mark as Paid"
                            >
                              <span className="h-1.5 w-1.5 bg-amber-500 rounded-full animate-pulse" />
                              Pending
                            </button>
                          )}
                        </td>
                        <td className="py-3.5 px-4 text-right flex items-center justify-end gap-2.5">
                          <button
                            id={`btn-print-sal-${salary.id}`}
                            onClick={() => setPrintSlip(salary)}
                            className="bg-white border hover:bg-zinc-50 border-zinc-200 text-[10px] font-bold px-2.5 py-1.5 rounded-lg text-zinc-800 transition cursor-pointer flex items-center gap-1 hover:border-zinc-350"
                          >
                            <Printer className="h-3 w-3 text-indigo-650" />
                            Slip
                          </button>

                          <button
                            id={`btn-delete-sal-${salary.id}`}
                            onClick={() => {
                              if (confirm("Are you sure you want to delete this payment record?")) {
                                onDeleteSalary(salary.id);
                              }
                            }}
                            className="p-1.5 text-zinc-400 hover:text-red-650 transition rounded-md border border-transparent hover:border-zinc-200 cursor-pointer"
                            title="Delete payroll slip"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>

        {/* Right column: Create slip voucher entry form (No Empty spaces) */}
        <div className="lg:col-span-1 space-y-6">
          <div className="bg-white border border-zinc-150 rounded-2xl p-6 shadow-xs" id="disburse-payroll-panel">
            <h3 className="font-display font-bold text-zinc-950 text-base mb-4 flex items-center gap-1.5">
              <Plus className="h-4.5 w-4.5 text-indigo-650" />
              Disburse Branch Stipend
            </h3>

            <form onSubmit={handleFormSubmit} className="space-y-4">
              
              {/* Preset Assistant buttons powered dynamically by user-added teachers */}
              <div>
                <label className="block text-[10px] font-bold text-zinc-450 uppercase tracking-widest mb-1.5">
                  Select from Registered Teachers
                </label>
                {teachers.length === 0 ? (
                  <div className="bg-amber-50 border border-amber-200 text-amber-900 text-[11px] p-3 rounded-xl font-semibold mb-3">
                    ⚠️ No registered teachers found in database list! <br/>
                    Please register them in the <strong>"Teachers Directory"</strong> tab first so that they appear here automatically.
                  </div>
                ) : (
                  <div className="grid grid-cols-1 gap-1.5 mb-3" id="quick-staff-shortcards">
                    {teachers.map((st, i) => (
                      <button
                        id={`btn-apply-teacher-preset-${i}`}
                        type="button"
                        key={st.id || i}
                        onClick={() => handleApplyStaff({ name: st.name, role: st.role, monthlySalary: st.monthlySalary })}
                        className="text-left bg-zinc-50 hover:bg-indigo-50 border hover:border-indigo-150 p-2.5 rounded-xl transition text-[11px] font-bold text-zinc-800 flex justify-between items-center cursor-pointer"
                      >
                        <div>
                          <p className="font-extrabold text-zinc-950 mb-0.5">{st.name}</p>
                          <p className="text-[9px] text-zinc-450 font-medium">{st.role}</p>
                        </div>
                        <span className="text-[10px] text-indigo-750 font-mono font-bold bg-indigo-50 px-2 py-1 rounded border border-indigo-100">
                          ₹{st.monthlySalary.toLocaleString()}
                        </span>
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <div>
                <label className="block text-[10px] font-bold text-zinc-500 uppercase tracking-widest mb-1.5">
                  Staff Member Name
                </label>
                <input
                  id="salary-staff-name"
                  type="text"
                  required
                  placeholder="e.g. Mr. Rajeev Sharma"
                  value={staffName}
                  onChange={(e) => setStaffName(e.target.value)}
                  className="w-full bg-zinc-50 border border-zinc-200 rounded-xl px-3 py-2 text-xs font-semibold text-zinc-800 focus:outline-none focus:ring-1 focus:ring-indigo-550 focus:bg-white"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-zinc-500 uppercase tracking-widest mb-1.5">
                  Faculty Designation Role
                </label>
                <input
                  id="salary-staff-role"
                  type="text"
                  required
                  placeholder="e.g. Senior IT Lecturer"
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                  className="w-full bg-zinc-50 border border-zinc-200 rounded-xl px-3 py-2 text-xs font-semibold text-zinc-800 focus:outline-none focus:ring-1 focus:ring-indigo-550 focus:bg-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-3" id="payroll-amount-month-row">
                <div>
                  <label className="block text-[10px] font-bold text-zinc-500 uppercase tracking-widest mb-1.5">
                    Amount (₹)
                  </label>
                  <input
                    id="salary-pay-amount"
                    type="number"
                    required
                    min="1"
                    placeholder="e.g. 15000"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    className="w-full bg-zinc-50 border border-zinc-200 focus:bg-white focus:ring-1 focus:ring-indigo-500 rounded-xl px-3 py-2.5 text-xs text-zinc-900 transition font-bold font-mono"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-zinc-500 uppercase tracking-widest mb-1.5">
                    Target Month
                  </label>
                  <select
                    id="salary-pay-month"
                    value={month}
                    onChange={(e) => setMonth(e.target.value)}
                    className="w-full bg-zinc-50 border border-zinc-200 rounded-xl px-3 py-2.5 text-xs text-zinc-800 focus:outline-none font-bold"
                  >
                    <option value="June 2026">June 2026</option>
                    <option value="May 2026">May 2026</option>
                    <option value="April 2026">April 2026</option>
                    <option value="March 2026">March 2026</option>
                    <option value="February 2026">Feb 2026</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3" id="payroll-mode-status-row">
                <div>
                  <label className="block text-[10px] font-bold text-zinc-500 uppercase tracking-widest mb-1.5">
                    Payment Mode
                  </label>
                  <select
                    id="salary-pay-mode"
                    value={paymentMode}
                    onChange={(e) => setPaymentMode(e.target.value as any)}
                    className="w-full bg-zinc-50 border border-zinc-200 rounded-xl px-3 py-2.5 text-xs text-zinc-800 font-bold focus:outline-none"
                  >
                    <option value="Cash">Cash Handover</option>
                    <option value="Online">UPI / Digital</option>
                    <option value="Bank Transfer">Bank Transfer</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-zinc-500 uppercase tracking-widest mb-1.5">
                    Roster Status
                  </label>
                  <select
                    id="salary-pay-status"
                    value={status}
                    onChange={(e) => setStatus(e.target.value as any)}
                    className="w-full bg-zinc-50 border border-zinc-200 rounded-xl px-3 py-2.5 text-xs text-zinc-800 font-bold focus:outline-none"
                  >
                    <option value="Paid">Disbursed (Paid)</option>
                    <option value="Pending">Pending Sync</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-zinc-500 uppercase tracking-widest mb-1.5">
                  Voucher Remarks Note
                </label>
                <input
                  id="salary-pay-remarks"
                  type="text"
                  placeholder="e.g. regular monthly stipend cleared"
                  value={remarks}
                  onChange={(e) => setRemarks(e.target.value)}
                  className="w-full bg-zinc-50 border border-zinc-200 rounded-xl px-3 py-2 text-xs text-zinc-700 font-medium focus:outline-none hover:bg-zinc-100/50"
                />
              </div>

              <button
                id="btn-salary-submit"
                type="submit"
                className="w-full bg-zinc-950 hover:bg-zinc-850 active:scale-98 transition text-white text-xs font-bold py-3 px-4 rounded-xl shadow-md cursor-pointer flex items-center justify-center gap-2"
              >
                Assemble Pay Voucher
                <IndianRupee className="h-4 w-4" />
              </button>
            </form>
          </div>
        </div>

      </div>
      </div>
      )}

      {/* Advanced Printable Slip Modal Voucher Overlay */}
      {printSlip && (
        <div id="print-modal-overlay" className="fixed inset-0 z-50 overflow-y-auto bg-black/60 flex items-center justify-center p-4">
          <div className="bg-white border rounded-3xl shadow-2xl max-w-lg w-full overflow-hidden relative" id="print-modal-container">
            
            {/* Action panel at the top (invisible on standard printer paper) */}
            <div className="bg-zinc-50 px-6 py-4 border-b flex justify-between items-center" id="print-controls">
              <span className="text-xs font-black uppercase text-indigo-700 flex items-center gap-1.5">
                <UserCheck className="h-4.5 w-4.5 text-indigo-650" />
                Voucher System Prepared
              </span>
              
              <div className="flex gap-2">
                <button
                  id="btn-trigger-hardware-print"
                  onClick={() => window.print()}
                  className="bg-zinc-950 text-white hover:bg-zinc-850 transition text-xs font-bold min-h-[36px] px-4 rounded-xl flex items-center gap-2 cursor-pointer"
                >
                  <Printer className="h-4 w-4" />
                  Print Physical Slip
                </button>
                <button
                  id="btn-close-print-slip"
                  onClick={() => setPrintSlip(null)}
                  className="bg-white hover:bg-zinc-100 border transition text-xs font-bold min-h-[36px] px-3 rounded-xl cursor-pointer"
                >
                  Close View
                </button>
              </div>
            </div>

            {/* Official Printable Receipt Box (Uses doubles and double borders to feel incredibly authentic and professional) */}
            <div className="p-8 space-y-6" id="salary-printable-voucher-zone">
              <div className="border-8 border-double border-zinc-800 p-6 space-y-6" style={{ minHeight: '480px' }}>
                
                <div className="text-center space-y-1 pb-4 border-b-2 border-dashed border-zinc-400">
                  <h1 className="text-2xl font-extrabold tracking-tight text-zinc-950 uppercase">ICE Computer Chauri Chaura</h1>
                  <p className="text-[9px] font-bold tracking-widest text-zinc-500 uppercase">ISO 9001:2015 ACCREDITED IT TRAINING INSTITUTE</p>
                  <p className="text-[9px] font-medium text-zinc-450 mt-1 uppercase font-mono">Chauri Chaura Branch, Gorakhpur, Uttar Pradesh</p>
                </div>

                <div className="text-center bg-zinc-100 py-1.5 rounded-lg border uppercase tracking-widest text-xs font-black text-zinc-850">
                  STAFF SALARY DISBURSEMENT SLIP
                </div>

                <div className="grid grid-cols-2 gap-4 text-xs font-semibold text-zinc-800 leading-relaxed font-mono">
                  <div className="space-y-1.5">
                    <p><span className="text-zinc-400 font-sans">FACULTY:</span> {printSlip.staffName}</p>
                    <p><span className="text-zinc-400 font-sans">DESIGNATION:</span> {printSlip.role}</p>
                    <p><span className="text-zinc-400 font-sans">TARGET PERIOD:</span> {printSlip.month}</p>
                  </div>
                  <div className="space-y-1.5 text-right">
                    <p><span className="text-zinc-400 font-sans">VOUCHER ID:</span> {printSlip.id.toUpperCase()}</p>
                    <p><span className="text-zinc-400 font-sans">DISBURSE DATE:</span> {printSlip.paymentDate}</p>
                    <p><span className="text-zinc-400 font-sans">CHANNEL:</span> {printSlip.paymentMode}</p>
                  </div>
                </div>

                <div className="mt-8 border-t border-b border-zinc-200 py-4">
                  <table className="w-full text-xs font-semibold">
                    <thead>
                      <tr className="border-b uppercase text-zinc-450 text-[10px] tracking-wide">
                        <th className="pb-2 text-left">Description</th>
                        <th className="pb-2 text-right">Gross Total</th>
                      </tr>
                    </thead>
                    <tbody className="text-zinc-800">
                      <tr>
                        <td className="py-2.5">
                          <p className="font-bold text-zinc-900">Professional faculty stipend allowances</p>
                          <p className="text-[10px] text-zinc-450 font-normal italic mt-0.5">{printSlip.remarks || "No additional deductions registered during the cohort month"}</p>
                        </td>
                        <td className="py-2.5 text-right font-mono font-bold text-zinc-900 text-sm">
                          ₹{printSlip.amount.toLocaleString('en-IN')}
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>

                <div className="flex justify-between items-center bg-zinc-50 rounded-xl p-4 text-zinc-800 text-xs border uppercase font-mono mt-6">
                  <span className="flex items-center gap-1.5 font-black text-emerald-800">
                    <CheckCircle className="h-4 w-4 text-emerald-600" /> VOUCHER CLEARED / PAID
                  </span>
                  <span className="font-bold text-zinc-900 font-mono text-sm">
                    ₹{printSlip.amount.toLocaleString('en-IN')}
                  </span>
                </div>

                {/* Authority stamp fields */}
                <div className="flex justify-between items-end pt-12 text-xs font-bold leading-normal text-zinc-800 font-sans">
                  <div className="text-center">
                    <div className="h-0.5 w-28 bg-zinc-300 mx-auto mb-2"></div>
                    <p className="text-[10px] text-zinc-450 uppercase tracking-widest font-bold">Faculty Signature</p>
                  </div>
                  <div className="text-center">
                    <div className="h-0.5 w-28 bg-zinc-300 mx-auto mb-2"></div>
                    <p className="text-[10px] text-indigo-700 uppercase tracking-widest font-extrabold flex items-center justify-center gap-1">
                      <Building className="h-3 w-3" /> Branch Registrar
                    </p>
                  </div>
                </div>

              </div>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}
