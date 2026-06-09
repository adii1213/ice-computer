import React, { useState } from "react";
import { 
  Search, 
  Phone, 
  User, 
  Edit, 
  Trash2, 
  XCircle,
  Mail,
  CalendarDays,
  CircleDot
} from "lucide-react";
import { Student, Course, Batch } from "../types";

interface StudentsListProps {
  students: Student[];
  courses: Course[];
  batches: Batch[];
  onEditStudent: (student: Student) => void;
  onDeleteStudent: (id: string) => void;
  onAddAdmission: () => void;
  userRole?: 'admin' | 'student';
}

export default function StudentsList({
  students,
  courses,
  batches,
  onEditStudent,
  onDeleteStudent,
  onAddAdmission,
  userRole = 'admin'
}: StudentsListProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [courseFilter, setCourseFilter] = useState("all");
  const [batchFilter, setBatchFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");

  // Map utilities
  const getCourseName = (id: string) => courses.find(c => c.id === id)?.name || "N/A";
  const getBatchName = (id: string) => batches.find(b => b.id === id)?.name || "N/A";

  // Filter pipeline
  const filteredStudents = students.filter(student => {
    const matchesSearch = 
      student.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      student.rollNo.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (student.phone && student.phone.includes(searchQuery)) ||
      (student.fatherName && student.fatherName.toLowerCase().includes(searchQuery.toLowerCase()));

    const matchesCourse = courseFilter === "all" || student.courseId === courseFilter;
    const matchesBatch = batchFilter === "all" || student.batchId === batchFilter;
    const matchesStatus = statusFilter === "all" || student.status === statusFilter;

    return matchesSearch && matchesCourse && matchesBatch && matchesStatus;
  });

  return (
    <div className="space-y-6" id="students-list-root">
      
      {/* Search and Filters Hub */}
      <div className="bg-white border border-zinc-150 rounded-2xl p-6 shadow-xs space-y-6" id="filters-container">
        
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex-1" id="search-wrapper">
            <label className="block text-xs font-bold text-zinc-450 uppercase tracking-wider mb-2">Search Student Index</label>
            <div className="relative">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4.5 w-4.5 text-zinc-400" />
              <input 
                id="student-search-input"
                type="text" 
                placeholder="Type trainee name, official Roll No., mobile number or guardian..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-zinc-50 border border-zinc-200 focus:bg-white focus:ring-4 focus:ring-indigo-550/5 focus:border-indigo-600 rounded-xl pl-11 pr-4 py-2.5 text-sm text-zinc-900 transition-all font-medium placeholder-zinc-400 focus:outline-none"
              />
            </div>
          </div>

          <div className="flex items-end self-end pt-5 md:pt-0" id="filter-actions-bg">
            {userRole === 'student' ? (
              <div className="bg-indigo-50 border border-indigo-150 rounded-xl px-4 py-2.5 text-xs text-indigo-800 font-bold flex items-center gap-2">
                <CircleDot className="h-4 w-4 text-indigo-500 animate-pulse" />
                <span>Read-Only Trainee Directory</span>
              </div>
            ) : (
              <button
                id="btn-trigger-register"
                onClick={onAddAdmission}
                className="bg-zinc-950 hover:bg-zinc-850 text-white rounded-xl px-5 py-3 text-xs font-bold shadow-md hover:shadow-lg transition-all inline-flex items-center gap-2 cursor-pointer active:scale-98"
              >
                <User className="h-4.5 w-4.5 text-emerald-450" />
                Register New Candidate
              </button>
            )}
          </div>
        </div>

        {/* Dropdowns filters */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4 border-t border-zinc-100" id="dropdown-filters">
          <div>
            <label className="block text-xs font-bold text-zinc-500 mb-1.5 uppercase tracking-wider">Course Curriculum</label>
            <select
              id="filter-course-select"
              value={courseFilter}
              onChange={(e) => setCourseFilter(e.target.value)}
              className="w-full bg-zinc-50 hover:bg-zinc-100/50 border border-zinc-200 rounded-xl py-2 px-3 text-xs text-zinc-800 transition font-semibold focus:outline-none focus:ring-1 focus:ring-indigo-500 focus:bg-white"
            >
              <option value="all">🛡️ All Registered Courses</option>
              {courses.map(c => (
                <option key={c.id} value={c.id}>{c.code} - {c.name}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-zinc-500 mb-1.5 uppercase tracking-wider">Scheduled Slots</label>
            <select
              id="filter-batch-select"
              value={batchFilter}
              onChange={(e) => setBatchFilter(e.target.value)}
              className="w-full bg-zinc-50 hover:bg-zinc-100/50 border border-zinc-200 rounded-xl py-2 px-3 text-xs text-zinc-800 transition font-semibold focus:outline-none focus:ring-1 focus:ring-indigo-500 focus:bg-white"
            >
              <option value="all">📅 All Batch Slots</option>
              {batches.map(b => (
                <option key={b.id} value={b.id}>{b.name} ({b.timeSlot})</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-zinc-500 mb-1.5 uppercase tracking-wider">Enrolment Status</label>
            <select
              id="filter-status-select"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="w-full bg-zinc-50 hover:bg-zinc-100/50 border border-zinc-200 rounded-xl py-2 px-3 text-xs text-zinc-800 transition font-semibold focus:outline-none focus:ring-1 focus:ring-indigo-500 focus:bg-white"
            >
              <option value="all">💼 All Candidates Status</option>
              <option value="Active">🟢 Active Enrolled</option>
              <option value="Completed">🎓 Graduated / Completed</option>
              <option value="Dropped">🔴 Dropped out</option>
            </select>
          </div>
        </div>

      </div>

      {/* Roster Database List */}
      <div className="bg-white border border-zinc-150 rounded-2xl overflow-hidden shadow-xs" id="roster-table-box">
        <div className="px-6 py-5 border-b border-zinc-150 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3" id="table-hdr">
          <div>
            <h3 className="font-display font-black text-zinc-950 text-xl">
              Admissions Registry
            </h3>
            <p className="text-xs text-zinc-450 mt-1">Official registry roll containing verified records list of ongoing sessions.</p>
          </div>
          <span className="text-[10px] font-mono font-bold bg-zinc-100 text-zinc-600 px-3 py-1 rounded-full uppercase tracking-wider">
            Verified Records Count: {filteredStudents.length}
          </span>
        </div>

        {filteredStudents.length === 0 ? (
          <div className="text-center py-20 px-4" id="empty-state">
            <XCircle className="h-12 w-12 text-zinc-300 mx-auto mb-4" />
            <h4 className="font-bold text-zinc-850 text-base">No matched students found</h4>
            <p className="text-zinc-500 text-xs mt-1.5 max-w-sm mx-auto">
              Please refine your search parameters or register a new candidate into the academy roster directory.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto" id="table-scroll-area">
            <table className="w-full text-left border-collapse" id="students-roster-table">
              <thead>
                <tr className="bg-zinc-50 border-b border-zinc-150 text-[10px] font-bold text-zinc-450 uppercase tracking-widest">
                  <th className="py-4 px-6">Official Reg Info</th>
                  <th className="py-4 px-6">Guardian & Mobile Contact</th>
                  <th className="py-4 px-6">Enrolled Course Curriculum</th>
                  <th className="py-4 px-6">Scheduled Timing Slot</th>
                  <th className="py-4 px-6">Status</th>
                  <th className="py-4 px-6 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100 text-sm">
                {filteredStudents.map(student => {
                  return (
                    <tr key={student.id} className="hover:bg-zinc-50/50 transition duration-150" id={`row-${student.id}`}>
                      {/* Name and Roll */}
                      <td className="py-4 px-6">
                        <div>
                          <p className="font-bold text-zinc-950 text-base">{student.name}</p>
                          <div className="flex items-center gap-2 mt-1.5">
                            <span className="text-[10px] font-mono font-bold text-indigo-800 bg-indigo-50 px-2 py-0.5 rounded">
                              {student.rollNo}
                            </span>
                            <div className="flex items-center gap-1 text-[11px] text-zinc-450 font-medium">
                              <CalendarDays className="h-3 w-3 text-zinc-400" />
                              <span>Adm: {student.admissionDate}</span>
                            </div>
                          </div>
                        </div>
                      </td>

                      {/* Contact information */}
                      <td className="py-4 px-6">
                        <p className="text-zinc-700 font-semibold text-xs">s/o {student.fatherName || "N/A"}</p>
                        <div className="space-y-1 mt-1.5">
                          <div className="flex items-center gap-1.5 text-xs text-zinc-500 font-medium">
                            <Phone className="h-3.5 w-3.5 text-zinc-400 shrink-0" />
                            <span>{student.phone || "No contact"}</span>
                          </div>
                          {student.email && (
                            <div className="flex items-center gap-1.5 text-[11px] text-zinc-450 truncate max-w-[160px] font-medium">
                              <Mail className="h-3.5 w-3.5 text-zinc-400 shrink-0" />
                              <span>{student.email}</span>
                            </div>
                          )}
                        </div>
                      </td>

                      {/* Course */}
                      <td className="py-4 px-6">
                        <span className="font-bold text-zinc-800 text-xs block truncate max-w-[220px]">
                          {getCourseName(student.courseId)}
                        </span>
                      </td>

                      {/* Batch */}
                      <td className="py-4 px-6">
                        <div className="space-y-1">
                          <span className="text-zinc-800 font-bold text-xs block">
                            {getBatchName(student.batchId)}
                          </span>
                          {batches.find(b => b.id === student.batchId) && (
                            <span className="text-[11px] text-zinc-400 font-medium block">
                              {batches.find(b => b.id === student.batchId)?.timeSlot}
                            </span>
                          )}
                        </div>
                      </td>

                      {/* Status */}
                      <td className="py-4 px-6">
                        <span className={`inline-flex items-center text-xs font-bold rounded-full px-3 py-1 ${
                          student.status === "Active" 
                            ? "bg-emerald-50 text-emerald-800 border border-emerald-100" 
                            : student.status === "Completed"
                            ? "bg-indigo-50 text-indigo-800 border border-indigo-100"
                            : "bg-zinc-100 text-zinc-600 border border-zinc-200"
                        }`}>
                          <CircleDot className={`h-3 w-3 mr-1.5 ${
                            student.status === "Active" 
                              ? "text-emerald-600" 
                              : student.status === "Completed"
                              ? "text-indigo-600"
                              : "text-zinc-500"
                          }`} />
                          {student.status}
                        </span>
                      </td>

                      {/* Action tools */}
                      <td className="py-4 px-6 text-right font-semibold">
                        {userRole === 'student' ? (
                          <span className="text-[10px] font-bold text-zinc-500 bg-zinc-100 border border-zinc-200/60 px-2.5 py-1 rounded-md select-none lowercase italic">
                            🔒 view-only
                          </span>
                        ) : (
                          <div className="flex items-center justify-end gap-2.5">
                            <button
                              id={`btn-edit-${student.id}`}
                              onClick={() => onEditStudent(student)}
                              className="p-2 bg-zinc-50 hover:bg-zinc-100 rounded-xl text-zinc-700 hover:text-zinc-950 transition-all font-semibold text-xs flex items-center gap-1.5 cursor-pointer shadow-xs border border-zinc-200/50"
                              title="Edit candidate data"
                            >
                              <Edit className="h-3.5 w-3.5" />
                              Edit
                            </button>
                            
                            <button
                              id={`btn-del-${student.id}`}
                              onClick={() => {
                                if (confirm(`Are you absolutely sure you want to delete ${student.name}'s registration record? All ledger invoice parameters will be archived.`)) {
                                  onDeleteStudent(student.id);
                                }
                              }}
                              className="p-2 bg-rose-50 hover:bg-rose-100 rounded-xl text-rose-600 hover:text-rose-700 transition-all cursor-pointer flex items-center justify-center border border-rose-100"
                              title="Delete record"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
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

    </div>
  );
}
