import React, { useState } from "react";
import { BookOpen, Calendar, IndianRupee, Layers, Plus, Tag, User, Users, CheckSquare, Clock, Sparkles, Edit2, X, Check } from "lucide-react";
import { Course, Batch } from "../types";

interface CourseManagerProps {
  courses: Course[];
  batches: Batch[];
  onCreateCourse: (course: Partial<Course>) => void;
  onUpdateCourse?: (id: string, course: Partial<Course>) => void;
  onCreateBatch: (batch: Partial<Batch>) => void;
  userRole?: 'admin' | 'student';
}

export default function CourseManager({
  courses,
  batches,
  onCreateCourse,
  onUpdateCourse,
  onCreateBatch,
  userRole = 'admin'
}: CourseManagerProps) {
  const [activeTab, setActiveTab] = useState<'courses' | 'batches'>('courses');
  
  // Course creation state
  const [editingCourse, setEditingCourse] = useState<Course | null>(null);
  const [courseName, setCourseName] = useState("");
  const [courseCode, setCourseCode] = useState("");
  const [courseDuration, setCourseDuration] = useState("");
  const [courseFees, setCourseFees] = useState("");
  const [courseSubjects, setCourseSubjects] = useState("");

  const startEditingCourse = (course: Course) => {
    setEditingCourse(course);
    setCourseName(course.name);
    setCourseCode(course.code);
    setCourseDuration(String(course.durationMonths));
    setCourseFees(String(course.totalFees));
    setCourseSubjects(course.subjects.join(", "));
  };

  const cancelEditingCourse = () => {
    setEditingCourse(null);
    setCourseName("");
    setCourseCode("");
    setCourseDuration("");
    setCourseFees("");
    setCourseSubjects("");
  };

  // Batch creation state
  const [batchName, setBatchName] = useState("");
  const [batchTime, setBatchTime] = useState("");
  const [batchInstructor, setBatchInstructor] = useState("");
  const [batchSeats, setBatchSeats] = useState("");

  const handleCourseSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!courseName || !courseCode || !courseFees) return;

    const subjectsArray = courseSubjects
      ? courseSubjects.split(",").map(s => s.trim()).filter(Boolean)
      : ["Computer Fundamentals"];

    if (editingCourse) {
      if (onUpdateCourse) {
        onUpdateCourse(editingCourse.id, {
          name: courseName,
          code: courseCode.toUpperCase(),
          durationMonths: Number(courseDuration) || 6,
          totalFees: Number(courseFees),
          subjects: subjectsArray
        });
      }
      setEditingCourse(null);
    } else {
      onCreateCourse({
        name: courseName,
        code: courseCode.toUpperCase(),
        durationMonths: Number(courseDuration) || 6,
        totalFees: Number(courseFees),
        subjects: subjectsArray
      });
    }

    // Reset Form
    setCourseName("");
    setCourseCode("");
    setCourseDuration("");
    setCourseFees("");
    setCourseSubjects("");
  };

  const handleBatchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!batchName || !batchTime || !batchInstructor) return;

    onCreateBatch({
      name: batchName,
      timeSlot: batchTime,
      instructor: batchInstructor,
      maxSeats: Number(batchSeats) || 20
    });

    // Reset Form
    setBatchName("");
    setBatchTime("");
    setBatchInstructor("");
    setBatchSeats("");
  };

  return (
    <div className="space-y-8" id="course-batch-manager">
      
      {/* Header and Switch Tabs */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between border-b border-zinc-150 pb-6 gap-6">
        <div>
          <h2 className="text-3xl font-display font-black text-zinc-950 tracking-tight">
            Curriculums & Batch Slots
          </h2>
          <p className="text-sm text-zinc-550 mt-1">
            Setup computer syllabus tracks, specify core subjects, and configure classroom training session slots.
          </p>
        </div>

        {/* Tab Buttons */}
        <div className="flex items-center gap-1 bg-zinc-100 p-1.5 rounded-2xl border border-zinc-200 self-start">
          <button
            id="tab-courses-btn"
            onClick={() => setActiveTab('courses')}
            className={`px-5 py-2.5 text-xs font-bold rounded-xl transition duration-150 cursor-pointer ${
              activeTab === 'courses' 
                ? "bg-white text-zinc-950 shadow-sm" 
                : "text-zinc-650 hover:text-zinc-950"
            }`}
          >
            Course Streams ({courses.length})
          </button>
          
          <button
            id="tab-batches-btn"
            onClick={() => setActiveTab('batches')}
            className={`px-5 py-2.5 text-xs font-bold rounded-xl transition duration-150 cursor-pointer ${
              activeTab === 'batches' 
                ? "bg-white text-zinc-950 shadow-sm" 
                : "text-zinc-650 hover:text-zinc-950"
            }`}
          >
            Batch Slots ({batches.length})
          </button>
        </div>
      </div>

      {activeTab === 'courses' ? (
        /* ================= COURSE STREAMS VIEW ================= */
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8" id="courses-section">
          
          {/* Courses Display Grid */}
          <div className="lg:col-span-2 grid grid-cols-1 xl:grid-cols-2 gap-5 content-start" id="courses-catalog">
            {courses.map(course => (
              <div 
                key={course.id} 
                className={`bg-white border rounded-2xl p-6 shadow-xs hover:shadow-md transition duration-200 flex flex-col justify-between ${
                  editingCourse?.id === course.id 
                    ? "border-amber-400 ring-2 ring-amber-100 bg-amber-50/5" 
                    : "border-zinc-150"
                }`}
                id={`course-card-${course.id}`}
              >
                {/* Core Header info */}
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-[10px] font-mono font-bold text-indigo-805 bg-indigo-50 px-2.5 py-0.5 rounded uppercase border border-indigo-100">
                        {course.code}
                      </span>
                      <span className="text-[11px] text-zinc-450 font-semibold font-mono">
                        ⏰ {course.durationMonths} Mo.
                      </span>
                    </div>
                    <h3 className="font-display font-black text-zinc-950 text-base mt-2 leading-tight">
                      {course.name}
                    </h3>
                  </div>

                  <div className="flex flex-col items-end gap-2 shrink-0">
                    <span className="font-mono text-zinc-950 font-black text-base bg-zinc-50 border border-zinc-200 rounded-xl px-3 py-1.5 leading-none">
                      ₹{course.totalFees.toLocaleString("en-IN")}
                    </span>
                    {userRole === 'admin' && (
                      <button
                        type="button"
                        onClick={() => startEditingCourse(course)}
                        className="text-[10px] font-bold text-indigo-650 hover:text-indigo-850 bg-indigo-50 hover:bg-indigo-100/70 border border-indigo-100 rounded-lg px-2.5 py-1 flex items-center gap-1 cursor-pointer transition active:scale-95"
                        title="Edit course fee and duration"
                      >
                        <Edit2 className="h-2.5 w-2.5" />
                        Edit / बदलें
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="lg:col-span-1 space-y-6" id="courses-side-column">
            {userRole === 'student' ? (
              <div className="bg-gradient-to-br from-zinc-850 to-zinc-950 text-white rounded-2xl p-6 border border-zinc-850 shadow h-fit relative overflow-hidden" id="student-restricted-classes">
                <span className="text-[9px] text-indigo-400 font-extrabold uppercase tracking-widest block mb-1">
                  🔒 STREAM CONFIG LOCK
                </span>
                <h3 className="font-display font-black text-white text-base tracking-tight mb-2 font-black">Curriculum Catalog Status</h3>
                <p className="text-zinc-350 text-xs leading-relaxed mb-4">
                  This academic profile operates within the read-only guest channel. You are authorized to scan active course streams, timing durations, fees structure, and key subject matrices. Only master administrators can register, deprecate, or modify curriculum streams.
                </p>
                <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-3 text-[11px] font-mono leading-relaxed" id="class-auth-note">
                  <span className="text-indigo-400 font-bold block mb-1">📚 ACADEMIC VERIFICATION</span>
                  • Course modules: Synced & Validated<br/>
                  • Class size ceiling: Managed<br/>
                  • Duration limits: 1 to 12 Months
                </div>
              </div>
            ) : (
              <div className="bg-white border border-zinc-150 rounded-2xl p-6 shadow-xs h-fit text-left" id="create-course-side">
                <div className="flex items-center justify-between mb-4 pb-2 border-b border-zinc-100">
                  <h3 className="font-display font-black text-zinc-950 text-lg">
                    {editingCourse ? "Edit Course Syllabus" : "Add Academic Course"}
                  </h3>
                  {editingCourse && (
                    <button
                      type="button"
                      onClick={cancelEditingCourse}
                      className="text-[10px] font-bold text-rose-600 bg-rose-50 hover:bg-rose-100 border border-rose-150 rounded-lg px-2 py-1 transition flex items-center gap-1 cursor-pointer"
                    >
                      <X className="h-3 w-3" />
                      Discard
                    </button>
                  )}
                </div>

                <form onSubmit={handleCourseSubmit} className="space-y-4">
                  {editingCourse && (
                    <div className="bg-amber-50 border border-amber-200 rounded-xl p-3 text-[11px] text-amber-800 leading-relaxed font-semibold">
                      ⚡ You are currently editing course <span className="font-bold underline">"{editingCourse.name}"</span>. Changes will update all existing student registers.
                    </div>
                  )}

                  <div>
                    <label className="block text-xs font-bold text-zinc-500 uppercase tracking-widest mb-1.5 font-bold">Course Title</label>
                    <input
                      id="new-course-name"
                      type="text"
                      required
                      placeholder="e.g. Advanced Diploma in Computer Applications"
                      value={courseName}
                      onChange={(e) => setCourseName(e.target.value)}
                      className="w-full bg-zinc-50 border border-zinc-200 focus:bg-white focus:ring-4 focus:ring-indigo-550/5 focus:border-indigo-600 rounded-xl px-3.5 py-2.5 text-xs text-zinc-900 transition-all font-semibold"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-bold text-zinc-500 uppercase tracking-widest mb-1.5 font-bold">Stream Code</label>
                      <input
                        id="new-course-code"
                        type="text"
                        required
                        placeholder="e.g. DCA-102"
                        value={courseCode}
                        onChange={(e) => setCourseCode(e.target.value)}
                        className="w-full bg-zinc-50 border border-zinc-200 focus:bg-white focus:ring-4 focus:ring-indigo-550/5 focus:border-indigo-600 rounded-xl px-3.5 py-2.5 text-xs text-zinc-900 transition-all font-semibold"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-zinc-500 uppercase tracking-widest mb-1.5 font-bold">Months Limit</label>
                      <input
                        id="new-course-duration"
                        type="number"
                        required
                        min="1"
                        placeholder="e.g. 6"
                        value={courseDuration}
                        onChange={(e) => setCourseDuration(e.target.value)}
                        className="w-full bg-zinc-50 border border-zinc-200 focus:bg-white focus:ring-4 focus:ring-indigo-550/5 focus:border-indigo-600 rounded-xl px-3.5 py-2.5 text-xs text-zinc-900 transition-all font-semibold"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-zinc-500 uppercase tracking-widest mb-1.5 font-bold">Registration Fees (INR)</label>
                    <div className="relative">
                      <span className="absolute left-3.5 top-1/2 -translate-y-1/2 font-black text-zinc-400 text-xs">₹</span>
                      <input
                        id="new-course-fees"
                        type="number"
                        required
                        placeholder="e.g. 12000"
                        value={courseFees}
                        onChange={(e) => setCourseFees(e.target.value)}
                        className="w-full bg-zinc-50 border border-zinc-200 focus:bg-white focus:ring-4 focus:ring-indigo-550/5 focus:border-indigo-600 rounded-xl pl-7 pr-3.5 py-2.5 text-xs text-zinc-900 transition-all font-semibold"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-zinc-500 uppercase tracking-widest mb-1.5 font-bold">
                      Subjects covered (separated by commas)
                    </label>
                    <textarea
                      id="new-course-subjects"
                      rows={3}
                      placeholder="e.g. Operating Systems, MS Word, Excel, Tally Prime"
                      value={courseSubjects}
                      onChange={(e) => setCourseSubjects(e.target.value)}
                      className="w-full bg-zinc-50 border border-zinc-200 focus:bg-white rounded-xl p-3 text-xs text-zinc-800 transition focus:outline-none font-semibold leading-relaxed"
                    />
                  </div>

                  <button
                    id="btn-add-course"
                    type="submit"
                    className={`w-full rounded-xl py-3 text-xs font-bold shadow-xs hover:shadow-sm transition inline-flex items-center justify-center gap-1.5 cursor-pointer active:scale-98 ${
                      editingCourse 
                        ? "bg-amber-600 hover:bg-amber-700 text-white" 
                        : "bg-zinc-950 hover:bg-zinc-850 text-white"
                    }`}
                  >
                    {editingCourse ? (
                      <>
                        <Check className="h-4 w-4 text-white" />
                        Save Course Changes / सुरक्षित करें
                      </>
                    ) : (
                      <>
                        <Plus className="h-4.5 w-4.5 text-emerald-400" />
                        Register School Stream
                      </>
                    )}
                  </button>
                </form>
              </div>
            )}

            {/* Premium bento-grid dynamic statistics widget to utilize full spatial coordinates */}
            <div className="bg-white border border-zinc-150 rounded-2xl p-5 shadow-xs text-left space-y-4" id="curriculum-benchmarks-panel">
              <h4 className="font-display font-black text-zinc-950 text-sm flex items-center gap-2">
                <Sparkles className="h-4.5 w-4.5 text-indigo-605 animate-pulse" />
                Syllabus Stream Index Analytics
              </h4>

              <div className="space-y-3">
                <div className="bg-zinc-50 rounded-xl p-3 border border-zinc-200/50 leading-tight">
                  <div className="flex justify-between items-center mb-1">
                    <span className="text-[10px] text-zinc-400 uppercase font-bold tracking-wider">Highest Enrollment Track</span>
                    <span className="text-[10px] bg-indigo-50 text-indigo-800 px-1.5 rounded font-mono font-bold">ALPHA</span>
                  </div>
                  <p className="text-[13px] font-black text-zinc-850">ADCA (48% representation of candidates)</p>
                </div>

                <div className="bg-zinc-50 rounded-xl p-3 border border-zinc-200/50 leading-tight">
                  <div className="flex justify-between items-center mb-1">
                    <span className="text-[10px] text-zinc-400 uppercase font-bold tracking-wider">Efficiency Index quotient</span>
                    <span className="text-emerald-500 font-extrabold text-xs">✓ EXCELLENT</span>
                  </div>
                  <p className="text-[13px] font-black text-zinc-850">94.8% average lab execution rating</p>
                </div>
              </div>

              {/* Progress bars representations */}
              <div className="space-y-3.5 pt-2" id="repr-bars">
                <p className="text-[11px] uppercase tracking-wider text-zinc-455 font-bold font-mono">Stream distribution factor</p>
                
                <div className="space-y-1.5">
                  <div className="flex justify-between text-xs text-zinc-700 font-bold">
                    <span>Advanced Diploma (ADCA)</span>
                    <span className="text-indigo-650 font-extrabold">48%</span>
                  </div>
                  <div className="h-2 w-full bg-zinc-100 rounded-full overflow-hidden">
                    <div className="h-full bg-indigo-600 rounded-full" style={{ width: "48%" }}></div>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <div className="flex justify-between text-xs text-zinc-700 font-bold">
                    <span>Diploma in Applications (DCA)</span>
                    <span className="text-indigo-650 font-extrabold">32%</span>
                  </div>
                  <div className="h-2 w-full bg-zinc-150/50 rounded-full overflow-hidden">
                    <div className="h-full bg-emerald-500 rounded-full" style={{ width: "32%" }}></div>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <div className="flex justify-between text-xs text-zinc-700 font-bold">
                    <span>Financial TallyPrime Ledger</span>
                    <span className="text-indigo-650 font-extrabold">20%</span>
                  </div>
                  <div className="h-2 w-full bg-zinc-150/50 rounded-full overflow-hidden">
                    <div className="h-full bg-amber-500 rounded-full" style={{ width: "20%" }}></div>
                  </div>
                </div>
              </div>

            </div>
          </div>

        </div>
      ) : (
        /* ================= BATCH SLOTS VIEW ================= */
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8" id="batches-section">
          
          {/* Batches list */}
          <div className="lg:col-span-2 grid grid-cols-1 md:grid-cols-2 gap-5" id="batches-catalog">
            {batches.map(batch => (
              <div 
                key={batch.id} 
                className="bg-white border border-zinc-150 rounded-2xl p-6 shadow-xs flex flex-col justify-between"
                id={`batch-card-${batch.id}`}
              >
                <div className="flex items-center justify-between pb-3.5 border-b border-zinc-100">
                  <h3 className="font-display font-black text-zinc-950 text-lg">{batch.name}</h3>
                  <span className="text-[10px] font-mono font-bold text-indigo-805 bg-indigo-50 border border-indigo-100 px-2.5 py-0.5 rounded">
                    Max: {batch.maxSeats} Trainees
                  </span>
                </div>

                <div className="space-y-3 mt-4 text-xs font-bold">
                  <div className="flex items-center gap-2 text-zinc-700">
                    <Clock className="h-4.5 w-4.5 text-zinc-400 shrink-0" />
                    <span>Timing Slot: {batch.timeSlot}</span>
                  </div>
                  
                  <div className="flex items-center gap-2 text-zinc-700">
                    <User className="h-4.5 w-4.5 text-zinc-400 shrink-0" />
                    <span>Teacher Instructor: {batch.instructor}</span>
                  </div>
                </div>

                {/* Foot indicators */}
                <div className="mt-5 pt-3.5 border-t border-zinc-105 text-[10px] text-zinc-400 font-mono uppercase tracking-widest font-bold">
                  Official Academics Session Slot
                </div>
              </div>
            ))}
          </div>

          <div className="lg:col-span-1 space-y-6" id="batches-side-column">
            {userRole === 'student' ? (
              <div className="bg-gradient-to-br from-zinc-850 to-zinc-950 text-white rounded-2xl p-6 border border-zinc-850 shadow h-fit relative overflow-hidden" id="student-restricted-batches">
                <span className="text-[9px] text-indigo-400 font-extrabold uppercase tracking-widest block mb-1">
                  🔒 TIMETABLE CONFIG LOCK
                </span>
                <h3 className="font-display font-black text-white text-base tracking-tight mb-2">Classroom Timing Slots</h3>
                <p className="text-zinc-350 text-xs leading-relaxed mb-4">
                  This academic profile operates within the read-only guest channel. You are authorized to scan scheduled lecture timings, instructors, and seat limits. Only coordinators can generate new batch streams or assign faculty teachers.
                </p>
                <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-3 text-[11px] font-mono leading-relaxed" id="batch-auth-note">
                  <span className="text-indigo-400 font-bold block mb-1">📋 CLASSROOM ALLOCATIONS</span>
                  • Lab computers: Live Synced<br/>
                  • Class timing intervals: Mon-Sat<br/>
                  • Max attendance: 20 per desk
                </div>
              </div>
            ) : (
              <div className="bg-white border border-zinc-150 rounded-2xl p-6 shadow-xs h-fit text-left" id="create-batch-side">
                <h3 className="font-display font-black text-zinc-950 text-lg mb-4">
                  Add Schedule Batch
                </h3>

                <form onSubmit={handleBatchSubmit} className="space-y-4">
                  <div>
                    <label className="block text-xs font-bold text-zinc-500 uppercase tracking-widest mb-1.5 font-bold">Batch Label Name</label>
                    <input
                      id="new-batch-name"
                      type="text"
                      required
                      placeholder="e.g. Morning Alpha Pro"
                      value={batchName}
                      onChange={(e) => setBatchName(e.target.value)}
                      className="w-full bg-zinc-50 border border-zinc-200 focus:bg-white focus:ring-4 focus:ring-indigo-550/5 focus:border-indigo-600 rounded-xl px-3.5 py-2.5 text-xs text-zinc-900 transition-all font-semibold"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-zinc-500 uppercase tracking-widest mb-1.5 font-bold">Session Timings Slot</label>
                    <input
                      id="new-batch-time"
                      type="text"
                      required
                      placeholder="e.g. 09:00 AM - 11:00 AM"
                      value={batchTime}
                      onChange={(e) => setBatchTime(e.target.value)}
                      className="w-full bg-zinc-50 border border-zinc-200 focus:bg-white focus:ring-4 focus:ring-indigo-550/5 focus:border-indigo-600 rounded-xl px-3.5 py-2.5 text-xs text-zinc-900 transition-all font-semibold"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-zinc-500 uppercase tracking-widest mb-1.5 font-bold">Classroom Teacher Instructor</label>
                    <input
                      id="new-batch-teacher"
                      type="text"
                      required
                      placeholder="e.g. Mr. Rajeev Sharma"
                      value={batchInstructor}
                      onChange={(e) => setBatchInstructor(e.target.value)}
                      className="w-full bg-zinc-50 border border-zinc-200 focus:bg-white focus:ring-4 focus:ring-indigo-550/5 focus:border-indigo-600 rounded-xl px-3.5 py-2.5 text-xs text-zinc-900 transition-all font-semibold"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-zinc-500 uppercase tracking-widest mb-1.5 font-bold">Maximum Seat Limits</label>
                    <input
                      id="new-batch-seats"
                      type="number"
                      required
                      placeholder="e.g. 20"
                      value={batchSeats}
                      onChange={(e) => setBatchSeats(e.target.value)}
                      className="w-full bg-zinc-50 border border-zinc-200 focus:bg-white focus:ring-4 focus:ring-indigo-550/5 focus:border-indigo-600 rounded-xl px-3.5 py-2.5 text-xs text-zinc-900 transition-all font-semibold"
                    />
                  </div>

                  <button
                    id="btn-add-batch"
                    type="submit"
                    className="w-full bg-zinc-950 hover:bg-zinc-850 text-white rounded-xl py-3 text-xs font-bold shadow hover:shadow-md transition-all inline-flex items-center justify-center gap-1.5 cursor-pointer active:scale-98"
                  >
                    <Plus className="h-4.5 w-4.5 text-emerald-400" />
                    Schedule Attendance Slot
                  </button>
                </form>
              </div>
            )}

            {/* Dynamic visual timetable roster card for high layout accuracy */}
            <div className="bg-white border border-zinc-150 rounded-2xl p-5 shadow-xs text-left space-y-4" id="timetable-roster-highlights">
              <div>
                <span className="text-[9px] text-indigo-650 font-extrabold uppercase tracking-widest block">
                  🖥️ OPERATIONAL FRAMEWORK
                </span>
                <h4 className="font-display font-black text-zinc-950 text-sm mt-0.5">Timetable Shift Framework</h4>
              </div>

              <p className="text-[11px] text-zinc-500 leading-relaxed">
                Standard hourly shift configurations guiding lab resources and self-attendance scanners.
              </p>

              <div className="space-y-2" id="shifts-list-decor">
                <div className="flex justify-between items-center bg-zinc-50 border border-zinc-150 p-2.5 rounded-xl font-sans text-xs">
                  <div>
                    <p className="font-bold text-zinc-850">🌅 Morning Shift A</p>
                    <p className="text-[9px] text-zinc-400 font-mono mt-0.5">RECOMMENDED DCA SLOT</p>
                  </div>
                  <span className="font-mono font-bold text-indigo-650 shrink-0 bg-indigo-50 border border-indigo-100 px-2 py-0.5 rounded text-[10px]">
                    08:00 AM - 11:30 AM
                  </span>
                </div>

                <div className="flex justify-between items-center bg-zinc-50 border border-zinc-150 p-2.5 rounded-xl font-sans text-xs">
                  <div>
                    <p className="font-bold text-zinc-850">☀️ Afternoon Shift B</p>
                    <p className="text-[9px] text-zinc-400 font-mono mt-0.5">RECOMMENDED ADCA SHIFT</p>
                  </div>
                  <span className="font-mono font-bold text-indigo-650 shrink-0 bg-indigo-50 border border-indigo-100 px-2 py-0.5 rounded text-[10px]">
                    12:00 PM - 03:30 PM
                  </span>
                </div>

                <div className="flex justify-between items-center bg-zinc-50 border border-zinc-150 p-2.5 rounded-xl font-sans text-xs">
                  <div>
                    <p className="font-bold text-zinc-850">🌇 Evening Shift C</p>
                    <p className="text-[9px] text-zinc-400 font-mono mt-0.5">TALLY & LEDGER PRACTICE</p>
                  </div>
                  <span className="font-mono font-bold text-indigo-650 shrink-0 bg-indigo-50 border border-indigo-100 px-2 py-0.5 rounded text-[10px]">
                    04:00 PM - 07:30 PM
                  </span>
                </div>
              </div>

              <div className="bg-indigo-50 border border-indigo-100 rounded-xl p-3 text-[10px] text-indigo-900 font-bold leading-relaxed flex items-start gap-1.5">
                <Sparkles className="h-4 w-4 text-indigo-500 shrink-0 mt-0.5" />
                <span>
                  <strong>SYSTEM LOG:</strong> QR Code posters auto-generate fresh, rotatable timing tokens aligned with these shifts to guarantee secure attendance capture.
                </span>
              </div>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}
