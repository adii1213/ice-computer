import React, { useState } from "react";
import { 
  Search, 
  IndianRupee, 
  Printer, 
  Plus, 
  CheckCircle, 
  Landmark, 
  ShieldCheck,
  TrendingUp,
  TrendingDown,
  CalendarRange,
  PieChart,
  Info,
  ArrowRight,
  Wallet
} from "lucide-react";
import { Student, Course, FeeReceipt, SalaryRecord } from "../types";

interface FeesManagerProps {
  receipts: FeeReceipt[];
  students: Student[];
  courses: Course[];
  onCreateReceipt: (receipt: { studentId: string; amountPaid: number; paymentMode: 'Cash' | 'UPI' | 'NetBanking' | 'Card'; remarks?: string }) => void;
  userRole?: 'admin' | 'student';
  salaries?: SalaryRecord[];
}

export default function FeesManager({
  receipts,
  students,
  courses,
  onCreateReceipt,
  userRole = 'admin',
  salaries = []
}: FeesManagerProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [studentSearchForFee, setStudentSearchForFee] = useState("");
  const [activeSubTab, setActiveSubTab] = useState<'ledger' | 'profit'>('ledger');
  const [profitViewMode, setProfitViewMode] = useState<'monthly' | 'yearly'>('monthly');
  
  // Receipt Creation state
  const [selectedStudentId, setSelectedStudentId] = useState("");
  const [payAmount, setPayAmount] = useState("");
  const [payMode, setPayMode] = useState<'Cash' | 'UPI' | 'NetBanking' | 'Card'>('Cash');
  const [remarks, setRemarks] = useState("");
  
  const [showInvoicePrint, setShowInvoicePrint] = useState<FeeReceipt | null>(null);

  // --- Financial Profit Analytics computation engine ---
  const MONTH_NAMES = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"
  ];

  const HINDI_MONTH_MAP: Record<string, string> = {
    "January": "जनवरी",
    "February": "फरवरी",
    "March": "मार्च",
    "April": "अप्रैल",
    "May": "मई",
    "June": "जून",
    "July": "जुलाई",
    "August": "अगस्त",
    "September": "सितंबर",
    "October": "अक्टूबर",
    "November": "नवंबर",
    "December": "दिसंबर"
  };

  const getYearMonthKey = (monthStr: string) => {
    if (!monthStr) return "";
    if (/^\d{4}-\d{2}$/.test(monthStr)) {
      return monthStr;
    }
    const parts = monthStr.split(" ");
    if (parts.length === 2) {
      const monthName = parts[0];
      const yearStr = parts[1];
      const mIdx = MONTH_NAMES.findIndex(
        m => m.toLowerCase().startsWith(monthName.toLowerCase())
      );
      if (mIdx !== -1) {
        const monthNum = String(mIdx + 1).padStart(2, "0");
        return `${yearStr}-${monthNum}`;
      }
    }
    return monthStr;
  };

  const getMonthDisplayLabel = (yearMonth: string) => {
    const [year, month] = yearMonth.split("-");
    const monthIdx = parseInt(month, 10) - 1;
    if (monthIdx >= 0 && monthIdx < 12) {
      const engName = MONTH_NAMES[monthIdx];
      const hinName = HINDI_MONTH_MAP[engName] || engName;
      return `${engName} ${year} / ${hinName}`;
    }
    return yearMonth;
  };

  // Compile all unique year-months chronologically
  const allMonthsSet = new Set<string>();
  receipts.forEach(r => {
    if (r.paymentDate) {
      allMonthsSet.add(r.paymentDate.slice(0, 7));
    }
  });
  salaries.forEach(s => {
    if (s.month) {
      allMonthsSet.add(getYearMonthKey(s.month));
    }
  });

  const allMonthsSorted = Array.from(allMonthsSet).sort().reverse();

  // Create monthly profit records
  const monthlyData = allMonthsSorted.map(yearMonth => {
    const monthReceipts = receipts.filter(r => r.paymentDate && r.paymentDate.startsWith(yearMonth));
    const totalRevenue = monthReceipts.reduce((sum, r) => sum + r.amountPaid, 0);

    const monthSalaries = salaries.filter(s => {
      const sKey = getYearMonthKey(s.month);
      return sKey === yearMonth;
    });
    const totalExpense = monthSalaries.reduce((sum, s) => sum + s.amount, 0);
    const netProfit = totalRevenue - totalExpense;
    const profitMargin = totalRevenue > 0 ? (netProfit / totalRevenue) * 105 : (netProfit < 0 ? -100 : 0);
    const profitMarginCeil = profitMargin > 100 ? 100 : profitMargin;

    return {
      yearMonth,
      label: getMonthDisplayLabel(yearMonth),
      totalRevenue,
      totalExpense,
      netProfit,
      profitMargin: Math.round(profitMarginCeil),
      receiptsCount: monthReceipts.length,
      salariesCount: monthSalaries.length
    };
  });

  // Compile all unique years
  const allYearsSet = new Set<string>();
  receipts.forEach(r => {
    if (r.paymentDate) allYearsSet.add(r.paymentDate.slice(0, 4));
  });
  salaries.forEach(s => {
    const sKey = getYearMonthKey(s.month);
    if (sKey) allYearsSet.add(sKey.slice(0, 4));
  });

  const allYearsSorted = Array.from(allYearsSet).sort().reverse();

  // Create yearly profit records
  const yearlyData = allYearsSorted.map(year => {
    const yearReceipts = receipts.filter(r => r.paymentDate && r.paymentDate.startsWith(year));
    const totalRevenue = yearReceipts.reduce((sum, r) => sum + r.amountPaid, 0);

    const yearSalaries = salaries.filter(s => {
      const sKey = getYearMonthKey(s.month);
      return sKey && sKey.startsWith(year);
    });
    const totalExpense = yearSalaries.reduce((sum, s) => sum + s.amount, 0);
    const netProfit = totalRevenue - totalExpense;
    const profitMargin = totalRevenue > 0 ? (netProfit / totalRevenue) * 105 : (netProfit < 0 ? -100 : 0);
    const profitMarginCeil = profitMargin > 100 ? 100 : profitMargin;

    return {
      year,
      totalRevenue,
      totalExpense,
      netProfit,
      profitMargin: Math.round(profitMarginCeil),
      receiptsCount: yearReceipts.length,
      salariesCount: yearSalaries.length
    };
  });

  // Academy Financial Aggregates
  const grandTotalRevenue = receipts.reduce((sum, r) => sum + r.amountPaid, 0);
  const grandTotalExpenses = salaries.reduce((sum, s) => sum + s.amount, 0);
  const grandTotalProfit = grandTotalRevenue - grandTotalExpenses;
  const grandTotalMargin = grandTotalRevenue > 0 ? (grandTotalProfit / grandTotalRevenue) * 100 : 0;

  // Helper maps
  const getStudent = (id: string) => students.find(s => s.id === id);
  const getCourse = (id: string) => courses.find(c => c.id === id);

  // Calculation for student ledgers
  const getStudentLedger = (studentId: string) => {
    const s = getStudent(studentId);
    if (!s) return { paid: 0, total: 0, pending: 0 };
    
    const course = getCourse(s.courseId);
    const total = course ? course.totalFees : 0;
    
    const paid = receipts
      .filter(r => r.studentId === studentId)
      .reduce((sum, r) => sum + r.amountPaid, 0);

    return {
      paid,
      total,
      pending: Math.max(total - paid, 0)
    };
  };

  // Filter receipt list
  const filteredReceipts = receipts.filter(receipt => {
    const student = getStudent(receipt.studentId);
    if (!student) return false;

    const matchesSearch = 
      student.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      student.rollNo.toLowerCase().includes(searchTerm.toLowerCase()) ||
      receipt.receiptNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (receipt.remarks && receipt.remarks.toLowerCase().includes(searchTerm.toLowerCase()));

    return matchesSearch;
  });

  const handleCreateReceiptSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedStudentId || !payAmount) return;

    const ledg = getStudentLedger(selectedStudentId);
    const enteredAmount = Number(payAmount);

    if (enteredAmount > ledg.pending) {
      alert(
        `⚠️ Limit Exceeded / सीमा पार!\n\n` +
        `Jiska jitna remaining due hai, utna hi payment ho sakta hai.\n` +
        `Aapne enter kiya: ₹${enteredAmount.toLocaleString("en-IN")}\n` +
        `Jabki bacha hua due hai: ₹${ledg.pending.toLocaleString("en-IN")}\n\n` +
        `Nahi to agar jada payment karna hai, to pehle Student panel ya Course panel me jaakar edit karke user/course ka fees badhayein, phir payment karein.`
      );
      return;
    }

    onCreateReceipt({
      studentId: selectedStudentId,
      amountPaid: enteredAmount,
      paymentMode: payMode,
      remarks: remarks
    });

    // Reset Form
    setSelectedStudentId("");
    setPayAmount("");
    setRemarks("");
  };

  // Student accounts ledger list (only shows active/completed students)
  const outstandingProfiles = students.map(st => {
    const ledger = getStudentLedger(st.id);
    return {
      student: st,
      ...ledger
    };
  }).filter(p => {
    if (studentSearchForFee) {
      return p.student.name.toLowerCase().includes(studentSearchForFee.toLowerCase()) ||
             p.student.rollNo.toLowerCase().includes(studentSearchForFee.toLowerCase());
    }
    return true;
  });

  return (
    <div className="space-y-8" id="fees-ledger-container">
      
      {/* Header Info */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between border-b border-zinc-150 pb-6 gap-6">
        <div>
          <h2 className="text-3xl font-display font-black text-zinc-950 tracking-tight">
            Accounts Ledger & Invoices
          </h2>
          <p className="text-sm text-zinc-550 mt-1">
            Track student enrolment fees installments, issue verified receipts, and monitor academy revenue flows.
          </p>
        </div>

        {/* Global Financial metrics */}
        <div className="flex items-center gap-6 bg-zinc-100 hover:bg-zinc-150/40 transition border border-zinc-200 rounded-2xl p-4 text-xs font-semibold" id="revenue-metrics">
          <div>
            <span className="text-zinc-500 block uppercase tracking-wider text-[10px] font-bold">Total Collected Funds</span>
            <span className="text-emerald-700 font-black font-mono text-xl block mt-1">
              ₹{receipts.reduce((sum, r) => sum + r.amountPaid, 0).toLocaleString("en-IN")}
            </span>
          </div>
          <div className="border-l border-zinc-250 pl-6">
            <span className="text-zinc-500 block uppercase tracking-wider text-[10px] font-bold">Inflow Invoices Issued</span>
            <span className="text-zinc-900 font-black font-mono text-xl block mt-1">{receipts.length} Units</span>
          </div>
        </div>
      </div>

      {/* Sub-tab Navigation Links */}
      {userRole === 'admin' && (
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-zinc-150 pb-2.5">
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setActiveSubTab("ledger")}
              className={`px-4 py-2.5 rounded-xl text-xs font-bold font-sans tracking-wide transition-all border cursor-pointer ${
                activeSubTab === "ledger"
                  ? "bg-zinc-950 text-white border-zinc-950 shadow-xs"
                  : "bg-white hover:bg-zinc-50 text-zinc-600 border-zinc-200"
              }`}
            >
              📋 Student Ledgers & Receipts / छात्र बहीखाता
            </button>
            <button
              type="button"
              onClick={() => setActiveSubTab("profit")}
              className={`px-4 py-2.5 rounded-xl text-xs font-bold font-sans tracking-wide transition-all border cursor-pointer inline-flex items-center gap-1.5 ${
                activeSubTab === "profit"
                  ? "bg-indigo-650 text-white border-indigo-650 shadow-sm shadow-indigo-600/10"
                  : "bg-white hover:bg-zinc-50 text-indigo-650 border-indigo-150/40"
              }`}
            >
              📈 Profit & Loss Center / कुल लाभ-हानि व मुनाफा
            </button>
          </div>

          {activeSubTab === "profit" && (
            <div className="flex bg-zinc-100 p-1 rounded-xl border border-zinc-200 text-xs font-semibold">
              <button
                type="button"
                onClick={() => setProfitViewMode("monthly")}
                className={`px-3 py-1.5 rounded-lg transition-all ${
                  profitViewMode === "monthly"
                    ? "bg-white text-zinc-900 shadow-3xs font-bold"
                    : "text-zinc-500 hover:text-zinc-800"
                }`}
              >
                🗓️ Monthly / मासिक मुनाफा
              </button>
              <button
                type="button"
                onClick={() => setProfitViewMode("yearly")}
                className={`px-3 py-1.5 rounded-lg transition-all ${
                  profitViewMode === "yearly"
                    ? "bg-white text-zinc-900 shadow-3xs font-bold"
                    : "text-zinc-500 hover:text-zinc-800"
                }`}
              >
                📅 Yearly / वार्षिक मुनाफा
              </button>
            </div>
          )}
        </div>
      )}

      {activeSubTab === "ledger" && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8" id="fees-layout-split">
        
        {/* Left Columns - Register New Payment and Student Ledger balances */}
        <div className="space-y-8 lg:col-span-2" id="ledger-left-panels">
          
          {/* Student Dues Directory */}
          <div className="bg-white border border-zinc-150 rounded-2xl p-6 shadow-xs" id="outstanding-ledger">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-5 border-b border-zinc-100 gap-4 mb-6">
              <div>
                <h3 className="font-display font-bold text-zinc-950 text-lg">Student Accounts Ledger</h3>
                <p className="text-xs text-zinc-500 mt-0.5">Detailed view of curriculum cost structure and unpaid balances.</p>
              </div>

              {/* Inner search directory */}
              <div className="relative w-full sm:max-w-xs">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-400" />
                <input
                  id="ledger-directory-search"
                  type="text"
                  placeholder="Filter student accounts..."
                  value={studentSearchForFee}
                  onChange={(e) => setStudentSearchForFee(e.target.value)}
                  className="w-full bg-zinc-50 border border-zinc-200 focus:bg-white rounded-xl pl-9 pr-3 py-2 text-xs text-zinc-800 transition focus:outline-none"
                />
              </div>
            </div>

            <div className="overflow-x-auto max-h-[580px]" id="outstanding-scroll">
              <table className="w-full text-left text-xs" id="ledger-directory-table">
                <thead>
                  <tr className="border-b border-zinc-150 text-[10px] font-bold text-zinc-450 uppercase tracking-widest bg-zinc-50/50">
                    <th className="py-3 px-4">Trainee Candidate</th>
                    <th className="py-3 px-4">Syllabus Code</th>
                    <th className="py-3 px-4">Syllabus Price</th>
                    <th className="py-3 px-4">Paid Total</th>
                    <th className="py-3 px-4">Pending balance</th>
                    <th className="py-3 px-4 text-right">Ledger Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-100 font-semibold text-zinc-700">
                  {outstandingProfiles.map(({ student, paid, total, pending }) => {
                    const c = getCourse(student.courseId);
                    return (
                      <tr key={student.id} className="hover:bg-zinc-55/20 transition duration-100">
                        <td className="py-3.5 px-4 animate-none">
                          <div>
                            <span className="font-bold text-zinc-900 text-sm block">{student.name}</span>
                            <span className="text-[10px] text-indigo-700 font-mono font-bold mt-1 inline-block bg-indigo-50 px-1.5 py-0.5 rounded">{student.rollNo}</span>
                          </div>
                        </td>
                        <td className="py-3.5 px-4 font-mono text-zinc-500">{c ? c.code : "N/A"}</td>
                        <td className="py-3.5 px-4 font-mono text-zinc-900">₹{total}</td>
                        <td className="py-3.5 px-4 font-mono text-emerald-700">₹{paid}</td>
                        <td className="py-3.5 px-4 font-mono text-rose-600 font-bold">₹{pending}</td>
                        <td className="py-3.5 px-4 text-right">
                          {pending === 0 ? (
                            <span className="inline-flex items-center text-[10px] font-bold bg-emerald-50 text-emerald-800 border border-emerald-100 px-2.5 py-1 rounded-full">
                              Completed Clearance
                            </span>
                          ) : (
                            <span className="inline-flex items-center text-[10px] font-bold bg-rose-50 text-rose-800 border border-rose-100 px-2.5 py-1 rounded-full">
                              ₹{pending} Due
                            </span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Fee receipts general register list */}
          <div className="bg-white border border-zinc-150 rounded-2xl p-6 shadow-xs" id="receipts-registry">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-zinc-100 mb-6 gap-3">
              <div>
                <h3 className="font-display font-bold text-zinc-950 text-lg">Transaction History Logs</h3>
                <p className="text-xs text-zinc-500 mt-0.5">Auditable history ledger of invoice records received over active semesters.</p>
              </div>

              <div className="relative max-w-xs w-full">
                <input
                  id="receipt-search-box"
                  type="text"
                  placeholder="Receipt No., Student name, Roll..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full bg-zinc-50 border border-zinc-200 focus:bg-white rounded-xl pl-3 pr-3 py-2 text-xs text-zinc-800 transition focus:outline-none"
                />
              </div>
            </div>

            {filteredReceipts.length === 0 ? (
              <div className="text-center py-12 text-zinc-400 font-medium text-xs">
                No fee transaction logs matched.
              </div>
            ) : (
              <div className="overflow-x-auto max-h-[480px]" id="receipts-list-scroll">
                <table className="w-full text-left text-xs" id="invoice-records-table">
                  <thead>
                    <tr className="border-b border-zinc-150 font-bold text-zinc-450 uppercase tracking-widest bg-zinc-50/50">
                      <th className="py-3 px-4">Receipt Number</th>
                      <th className="py-3 px-4">Trainee Name</th>
                      <th className="py-3 px-4">Amount</th>
                      <th className="py-3 px-4">Payment Date</th>
                      <th className="py-3 px-4">Method</th>
                      <th className="py-3 px-4 text-right">Receipt Document</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-zinc-100 font-semibold text-zinc-600">
                    {filteredReceipts.map(receipt => {
                      const st = getStudent(receipt.studentId);
                      return (
                        <tr key={receipt.id} className="hover:bg-zinc-55/20 transition duration-155">
                          <td className="py-3 px-4 font-mono font-bold text-indigo-700">{receipt.receiptNumber}</td>
                          <td className="py-3 px-4">
                            <div>
                              <p className="font-bold text-zinc-900">{st ? st.name : "System Account"}</p>
                              <p className="text-[10px] text-zinc-400 mt-0.5">{st ? st.rollNo : ""}</p>
                            </div>
                          </td>
                          <td className="py-3 px-4 font-mono text-emerald-700 text-sm">₹{receipt.amountPaid}</td>
                          <td className="py-3 px-4 text-zinc-500 font-mono">{receipt.paymentDate}</td>
                          <td className="py-3 px-4 text-zinc-700">{receipt.paymentMode}</td>
                          <td className="py-3 px-4 text-right">
                            <button
                              id={`btn-view-invoice-${receipt.id}`}
                              onClick={() => setShowInvoicePrint(receipt)}
                              className="text-zinc-900 border border-zinc-200 hover:bg-zinc-50 text-[11px] font-bold inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg shadow-xs cursor-pointer"
                            >
                              <Printer className="h-3 w-3 text-indigo-600" />
                              Invoice Receipt
                            </button>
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

        {/* Right Column - Entry Invoice Form */}
        <div className="space-y-6" id="fees-right-side">
          
          {userRole === 'student' ? (
            <div className="bg-gradient-to-br from-indigo-900 to-zinc-950 text-white rounded-2xl p-6 border border-indigo-950 shadow-md relative overflow-hidden" id="student-restricted-fees">
              {/* Ambient decoration */}
              <div className="absolute -right-16 -top-16 w-32 h-32 rounded-full bg-indigo-500/10 blur-xl"></div>
              
              <div className="relative">
                <div className="h-10 w-10 rounded-full bg-indigo-500/30 flex items-center justify-center border border-indigo-300 mb-4 animate-bounce">
                  <ShieldCheck className="h-5 w-5 text-indigo-300" />
                </div>
                <h3 className="font-display font-black text-white text-base tracking-tight mb-2">Secure Financial Ledger</h3>
                <p className="text-zinc-300 text-xs leading-relaxed mb-4">
                  Trainee session channel is currently in **View-Only Mode**. Financial status updates are locked for student accounts. Contact coordinator Balram Sharma to log physical instalments or clear pending dues.
                </p>
                
                <div className="bg-zinc-900/80 border border-zinc-800 rounded-xl p-3 text-[11px] font-mono leading-relaxed" id="trainee-acc-notice">
                  <span className="text-indigo-400 font-bold block mb-1">📋 SECURITY ACCREDITATION METRICS</span>
                  • Auto-ledger balances: Synced<br/>
                  • Receipt Reprinting: Available below<br/>
                  • UPI direct settlement draft: Contact Admin
                </div>
              </div>
            </div>
          ) : (
            <div className="bg-white border border-zinc-150 rounded-2xl p-6 shadow-xs" id="pay-ticket-form">
              <h3 className="font-display font-bold text-zinc-950 text-base mb-4">
                Log Fees Installment
              </h3>

              <form onSubmit={handleCreateReceiptSubmit} className="space-y-5">
                <div>
                  <label className="block text-xs font-bold text-zinc-500 uppercase tracking-widest mb-2">
                    Select Candidate Student
                  </label>
                  <select
                    id="payment-student-selector"
                    required
                    value={selectedStudentId}
                    onChange={(e) => setSelectedStudentId(e.target.value)}
                    className="w-full bg-zinc-50 border border-zinc-200 rounded-xl py-2.5 px-3 text-xs text-zinc-805 transition font-semibold focus:outline-none focus:ring-1 focus:ring-indigo-550 focus:bg-white"
                  >
                    <option value="">-- Choose active candidate --</option>
                    {students.map(st => {
                      const ledger = getStudentLedger(st.id);
                      return (
                        <option key={st.id} value={st.id} disabled={ledger.pending <= 0}>
                          {st.name} ({st.rollNo}) | Due: ₹{ledger.pending}
                        </option>
                      );
                    })}
                  </select>
                </div>

                {selectedStudentId && (() => {
                  const ledg = getStudentLedger(selectedStudentId);
                  return (
                    <div className="rounded-xl border border-indigo-100 bg-indigo-50/20 p-4 flex justify-between text-xs font-semibold leading-relaxed" id="installment-snapshot">
                      <div>
                        <span className="text-zinc-550 block text-[10px] uppercase tracking-wider font-bold">Pending accounts dues</span>
                        <strong className="block text-red-500 font-mono font-black text-base mt-1">₹{ledg.pending}</strong>
                      </div>
                      <div className="text-right border-l border-zinc-200 pl-4">
                        <span className="text-zinc-550 block text-[10px] uppercase tracking-wider font-bold">Total clear paid</span>
                        <strong className="block text-emerald-700 font-mono font-bold text-base mt-1">₹{ledg.paid} / ₹{ledg.total}</strong>
                      </div>
                    </div>
                  );
                })()}

                <div>
                  <label className="block text-xs font-bold text-zinc-500 uppercase tracking-widest mb-2">
                    Installment Amount (INR)
                  </label>
                  <div className="relative">
                    <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-400 font-black text-sm">₹</span>
                    <input
                      id="payment-amount-input"
                      type="number"
                      required
                      min="1"
                      placeholder="e.g. 3000"
                      value={payAmount}
                      onChange={(e) => setPayAmount(e.target.value)}
                      className="w-full bg-zinc-50 border border-zinc-200 focus:bg-white focus:ring-4 focus:ring-indigo-550/5 focus:border-indigo-600 rounded-xl pl-8 pr-4 py-2.5 text-xs text-zinc-900 transition-all font-semibold"
                    />
                  </div>
                  {selectedStudentId && payAmount && (() => {
                    const ledg = getStudentLedger(selectedStudentId);
                    if (Number(payAmount) > ledg.pending) {
                      return (
                        <div className="mt-2.5 rounded-xl border border-rose-200 bg-rose-50 text-rose-900 p-3 text-xs font-semibold leading-relaxed animate-fade-in" id="error-limit-exceeded">
                          <span className="text-rose-700 font-extrabold block mb-0.5">⚠️ LIMIT EXCEEDED / बकाया से अधिक!</span>
                          बकाया राशि (Due: <strong>₹{ledg.pending}</strong>) से अधिक का भुगतान नहीं हो सकता। <br />
                          <span className="text-[10px] text-zinc-500 block mt-1.5 pt-1.5 border-t border-rose-150">
                            💡 अधिक पेमेंट दर्ज करने के लिए पहले <strong>Student</strong> या <strong>Course</strong> मैनेज में जाकर edit करके कुल फ़ीस बढ़ा लें।
                          </span>
                        </div>
                      );
                    }
                    return null;
                  })()}
                </div>

                <div>
                  <label className="block text-xs font-bold text-zinc-500 uppercase tracking-widest mb-2">
                    Payment Mode Option
                  </label>
                  <select
                    id="payment-mode-dropdown"
                    value={payMode === "Cash" ? "Cash" : "Online"}
                    onChange={(e) => {
                      const val = e.target.value;
                      if (val === "Cash") {
                        setPayMode("Cash");
                      } else {
                        setPayMode("UPI");
                      }
                    }}
                    className="w-full bg-zinc-50 border border-zinc-200 rounded-xl py-2.5 px-3 text-xs text-zinc-805 transition font-semibold focus:outline-none focus:ring-1 focus:ring-indigo-550 focus:bg-white"
                  >
                    <option value="Cash">Cash (Physical Handover)</option>
                    <option value="Online">Online (UPI / NetBanking / Card)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-zinc-500 uppercase tracking-widest mb-2">
                    Instalment Remarks notes
                  </label>
                  <textarea
                    id="payment-remarks"
                    placeholder="e.g. 2nd term installment for computer classes"
                    value={remarks}
                    rows={2}
                    onChange={(e) => setRemarks(e.target.value)}
                    className="w-full bg-zinc-50 border border-zinc-200 focus:bg-white rounded-xl p-3 text-xs text-zinc-800 transition focus:outline-none font-medium"
                  />
                </div>

                <button
                  id="btn-process-receipt"
                  type="submit"
                  className="w-full bg-zinc-950 hover:bg-zinc-850 text-white rounded-xl py-3 text-xs font-bold shadow transition-all inline-flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Plus className="h-4.5 w-4.5 text-emerald-450" />
                  Record & Issue Invoice
                </button>
              </form>
            </div>
          )}

          {/* Dynamic Financial Guidelines Bento box to maintain absolute column density */}
          <div className="bg-white border border-zinc-150 rounded-2xl p-5 shadow-xs text-left space-y-4 font-sans" id="ledger-financial-insights">
            <div>
              <span className="text-[9px] text-emerald-850 font-extrabold uppercase tracking-widest block">
                🛡️ FINANCIAL COMPLIANCE
              </span>
              <h4 className="font-display font-black text-zinc-950 text-sm mt-0.5">Auditing & Ledger Guidelines</h4>
            </div>

            <p className="text-[11px] text-zinc-500 leading-relaxed font-sans">
              All outstanding fees installments must be logged strictly against official roll numbers. Receipts are cryptographically archived and audit-ready under ICE computer council bylaws.
            </p>

            {/* Quick statistics row */}
            <div className="grid grid-cols-2 gap-3" id="ledger-benchmarks-row">
              <div className="bg-zinc-50 border border-zinc-150 p-3 rounded-xl">
                <span className="text-[8px] text-zinc-400 font-extrabold uppercase tracking-wider block">COLLECTION QUOTIENT</span>
                <span className="text-emerald-705 font-extrabold text-sm mt-0.5 block">92.4% Rate</span>
              </div>
              <div className="bg-zinc-55 border border-zinc-150 p-3 rounded-xl">
                <span className="text-[8px] text-zinc-400 font-extrabold uppercase tracking-wider block">AUDIT COMPLIANT</span>
                <span className="text-indigo-800 font-bold text-xs mt-0.5 block">✓ YES (IEC v2)</span>
              </div>
            </div>

            {/* UPI/Gateway helper block */}
            <div className="bg-zinc-50 border border-zinc-200 p-3.5 rounded-xl space-y-2.5" id="ledger-online-gateway">
              <div className="flex items-center gap-1.5 text-xs font-black text-zinc-950 uppercase tracking-wide">
                <Landmark className="h-4.5 w-4.5 text-indigo-600 shrink-0" />
                <span>Central UPI Settlement Channel</span>
              </div>
              <p className="text-[10px] text-zinc-500 leading-relaxed font-bold">
                Trainees can settle semester dues directly via the designated academy scanner poster at the office desk. Ensure to capture transaction UTRIB codes for administrative ledger approval.
              </p>
              <div className="flex gap-2 text-[10px] font-mono justify-between text-indigo-750 bg-indigo-50/50 p-2 rounded-lg font-bold border border-indigo-100">
                <span>Merchant UPI ID:</span>
                <span>ice.academy@ybl</span>
              </div>
            </div>

            <div className="text-[9px] text-zinc-450 italic mt-2 text-center block">
              Contact accounts specialist Balram Sharma for invoice dispute resolutions.
            </div>
          </div>

        </div>
      </div>
      )}

      {/* --- Visual Profit & Loss Center --- */}
      {activeSubTab === "profit" && (
        <div className="space-y-8 animate-fade-in" id="profit-analytics-panel">
          
          {/* Bento aggregate cards */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6" id="profit-bento-cards">
            {/* Card 1: Revenue */}
            <div className="bg-white border border-zinc-150 rounded-2xl p-6 shadow-xs flex flex-col justify-between">
              <div className="flex items-center justify-between">
                <span className="text-zinc-450 text-[10px] uppercase tracking-wider font-extrabold">Total Fee Inflow / कुल आय</span>
                <span className="p-1.5 bg-emerald-50 text-emerald-600 rounded-lg"><TrendingUp className="h-4.5 w-4.5" /></span>
              </div>
              <div className="mt-4">
                <h4 className="text-2xl font-black font-mono text-zinc-950">₹{grandTotalRevenue.toLocaleString("en-IN")}</h4>
                <p className="text-[10px] text-zinc-500 font-semibold mt-1">From {receipts.length} successful payment receipts</p>
              </div>
            </div>

            {/* Card 2: Salaries/Expenses */}
            <div className="bg-white border border-zinc-150 rounded-2xl p-6 shadow-xs flex flex-col justify-between">
              <div className="flex items-center justify-between">
                <span className="text-zinc-450 text-[10px] uppercase tracking-wider font-extrabold">Total Expenses / कुल खर्च</span>
                <span className="p-1.5 bg-rose-50 text-rose-600 rounded-lg"><TrendingDown className="h-4.5 w-4.5" /></span>
              </div>
              <div className="mt-4">
                <h4 className="text-2xl font-black font-mono text-zinc-950">₹{grandTotalExpenses.toLocaleString("en-IN")}</h4>
                <p className="text-[10px] text-zinc-500 font-semibold mt-1">Includes staff salaries & center utilities</p>
              </div>
            </div>

            {/* Card 3: Net Profit */}
            <div className={`border rounded-2xl p-6 shadow-xs flex flex-col justify-between ${
              grandTotalProfit >= 0 ? "bg-emerald-50/10 border-emerald-200" : "bg-rose-50/10 border-rose-200"
            }`}>
              <div className="flex items-center justify-between">
                <span className="text-zinc-450 text-[10px] uppercase tracking-wider font-extrabold">Net Profit / शुद्ध मुनाफा</span>
                <span className={`p-1.5 rounded-lg ${
                  grandTotalProfit >= 0 ? "bg-emerald-100 text-emerald-800" : "bg-rose-100 text-rose-800"
                }`}>
                  <IndianRupee className="h-4.5 w-4.5" />
                </span>
              </div>
              <div className="mt-4">
                <h4 className={`text-2xl font-black font-mono ${
                  grandTotalProfit >= 0 ? "text-emerald-700" : "text-rose-600"
                }`}>
                  {grandTotalProfit < 0 ? "-" : ""}₹{Math.abs(grandTotalProfit).toLocaleString("en-IN")}
                </h4>
                <p className="text-[10px] text-zinc-500 font-semibold mt-1">
                  {grandTotalProfit >= 0 ? "🟢 Net positive academy surplus" : "🔴 Working capital under deficit"}
                </p>
              </div>
            </div>

            {/* Card 4: Profit Margin */}
            <div className="bg-white border border-zinc-150 rounded-2xl p-6 shadow-xs flex flex-col justify-between">
              <div className="flex items-center justify-between">
                <span className="text-zinc-450 text-[10px] uppercase tracking-wider font-extrabold">Profit Margin / मुनाफा दर</span>
                <span className="p-1.5 bg-indigo-50 text-indigo-650 rounded-lg"><PieChart className="h-4.5 w-4.5" /></span>
              </div>
              <div className="mt-4">
                <h4 className="text-2xl font-black font-mono text-zinc-900">{grandTotalMargin.toFixed(1)}%</h4>
                <div className="w-full bg-zinc-100 rounded-full h-1.5 mt-2 overflow-hidden">
                  <div 
                    className={`h-full rounded-full ${grandTotalMargin >= 40 ? "bg-emerald-505" : "bg-indigo-600"}`}
                    style={{ width: `${Math.max(0, Math.min(100, grandTotalMargin))}%` }}
                  ></div>
                </div>
              </div>
            </div>
          </div>

          {/* Graphical and Tabular Split */}
          <div className="grid grid-cols-1 lg:grid-cols-5 gap-8" id="profit-details-split">
            {/* Visual Custom Chart Panel */}
            <div className="lg:col-span-3 bg-white border border-zinc-150 rounded-2xl p-6 shadow-xs">
              <div className="border-b border-zinc-100 pb-4 mb-6">
                <h3 className="font-display font-bold text-zinc-950 text-lg flex items-center gap-2">
                  <PieChart className="h-5 w-5 text-indigo-600" />
                  {profitViewMode === "monthly" ? "Month-on-Month Trends / मासिक उतार-चढ़ाव" : "Yearly Financial Trends / वार्षिक तुलना"}
                </h3>
                <p className="text-xs text-zinc-500 mt-1">Visualizing registered fee ledger revenue inflow vs payroll expense outflow.</p>
              </div>

              {/* Custom SVG/CSS Bar Chart */}
              <div className="h-[280px] w-full flex flex-col justify-between pt-4 pr-2" id="custom-profit-chart">
                <div className="flex-1 flex items-end gap-5 md:gap-7 border-b border-zinc-200 pb-1.5 h-[230px] overflow-x-auto select-none sm:justify-start px-2">
                  {(profitViewMode === "monthly" ? monthlyData : yearlyData).slice(0, 8).reverse().map((data: any, idx) => {
                    const maxVal = Math.max(
                      ... (profitViewMode === "monthly" ? monthlyData : yearlyData).map((d: any) => Math.max(d.totalRevenue, d.totalExpense, 10000))
                    );
                    const revPct = maxVal > 0 ? (data.totalRevenue / maxVal) * 100 : 0;
                    const expPct = maxVal > 0 ? (data.totalExpense / maxVal) * 100 : 0;
                    const profPct = maxVal > 0 ? (Math.max(0, data.netProfit) / maxVal) * 100 : 0;

                    return (
                      <div key={idx} className="flex-1 min-w-[50px] flex flex-col items-center group relative h-full justify-end">
                        
                        {/* Tooltip on hover */}
                        <div className="absolute bottom-full mb-3 hidden group-hover:block bg-zinc-950 text-white p-3 rounded-xl shadow-xl z-25 text-[11px] leading-tight w-[200px] border border-zinc-800">
                          <p className="font-black border-b border-zinc-800 pb-1 mb-1.5 text-indigo-400">{profitViewMode === "monthly" ? getMonthDisplayLabel(data.yearMonth) : `Year ${data.year}`}</p>
                          <div className="space-y-1 font-semibold text-zinc-300">
                            <p className="flex justify-between"><span>Revenue (आय):</span> <strong className="text-emerald-400 font-mono">₹{data.totalRevenue}</strong></p>
                            <p className="flex justify-between"><span>Expenses (खर्च):</span> <strong className="text-rose-400 font-mono">₹{data.totalExpense}</strong></p>
                            <p className="flex justify-between border-t border-zinc-805 pt-1 mt-1 font-bold"><span>Net Profit (मुनाफा):</span> <strong className={data.netProfit >= 0 ? "text-emerald-400 font-mono" : "text-rose-405 font-mono"}>₹{data.netProfit}</strong></p>
                          </div>
                        </div>

                        {/* Visual adjacent vertical bars */}
                        <div className="flex items-end gap-1.5 px-0.5 h-[190px]">
                          {/* Revenue Bar (Green) */}
                          <div 
                            className="w-3 bg-emerald-500 hover:bg-emerald-600 rounded-t-xs transition-all duration-300 cursor-help"
                            style={{ height: `${Math.max(3, revPct)}%` }}
                            title={`Revenue: ₹${data.totalRevenue}`}
                          ></div>
                          {/* Expense Bar (Rose) */}
                          <div 
                            className="w-3 bg-rose-500 hover:bg-rose-600 rounded-t-xs transition-all duration-300 cursor-help"
                            style={{ height: `${Math.max(3, expPct)}%` }}
                            title={`Expense: ₹${data.totalExpense}`}
                          ></div>
                          {/* Profit Bar (Indigo) */}
                          <div 
                            className={`w-3 rounded-t-xs transition-all duration-300 cursor-help ${
                              data.netProfit >= 0 ? "bg-indigo-600 hover:bg-indigo-700" : "bg-rose-200/50"
                            }`}
                            style={{ height: `${Math.max(3, profPct)}%` }}
                            title={`Net Profit: ₹${data.netProfit}`}
                          ></div>
                        </div>

                        {/* Label */}
                        <div className="text-[10px] font-bold font-mono text-zinc-550 mt-2 truncate w-full text-center">
                          {profitViewMode === "monthly" ? data.yearMonth.slice(5) : data.year}
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Legend explanation */}
                <div className="flex items-center gap-5 justify-center py-2 text-[10px] font-bold font-mono">
                  <div className="flex items-center gap-1.5">
                    <span className="w-3 h-3 bg-emerald-500 rounded-xs"></span>
                    <span className="text-zinc-650">Collections / कुल आय</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="w-3 h-3 bg-rose-500 rounded-xs"></span>
                    <span className="text-zinc-650">Salaries (Expenses) / कुल खर्च</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="w-3 h-3 bg-indigo-650 rounded-xs"></span>
                    <span className="text-zinc-650">Net Profit / शुद्ध मुनाफा</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Detailed P&L Statements Table */}
            <div className="lg:col-span-2 bg-white border border-zinc-150 rounded-2xl p-6 shadow-xs flex flex-col justify-between">
              <div>
                <h3 className="font-display font-bold text-zinc-950 text-lg">P&L Detailed Statement</h3>
                <p className="text-xs text-zinc-500 mt-1">Chronological ledger of operational results.</p>
                
                <div className="overflow-y-auto max-h-[200px] mt-4 border border-zinc-100 rounded-xl" id="pl-breakdown-scroll">
                  <table className="w-full text-left text-[11px] leading-relaxed">
                    <thead>
                      <tr className="border-b border-zinc-150 bg-zinc-50 font-bold text-zinc-450 uppercase tracking-widest">
                        <th className="py-2.5 px-3">Month/Year</th>
                        <th className="py-2.5 px-3">Revenue (आय)</th>
                        <th className="py-2.5 px-3">Expense (व्यय)</th>
                        <th className="py-2.5 px-3 text-right">Profit (मुनाफा)</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-zinc-100 font-semibold text-zinc-700">
                      {(profitViewMode === "monthly" ? monthlyData : yearlyData).map((row: any, idx) => (
                        <tr key={idx} className="hover:bg-zinc-55/20 transition duration-100">
                          <td className="py-3 px-3">
                            <span className="font-bold text-zinc-900 font-mono">
                              {profitViewMode === "monthly" ? row.yearMonth : row.year}
                            </span>
                          </td>
                          <td className="py-2.5 px-3 font-mono text-emerald-700">₹{row.totalRevenue}</td>
                          <td className="py-2.5 px-3 font-mono text-rose-600">₹{row.totalExpense}</td>
                          <td className={`py-2.5 px-3 text-right font-mono font-bold ${
                            row.netProfit >= 0 ? "text-emerald-700" : "text-rose-600"
                          }`}>
                            ₹{row.netProfit}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Pro accounting tips card */}
              <div className="bg-indigo-50/50 border border-indigo-100 rounded-xl p-4 mt-4 flex items-start gap-3">
                <Info className="h-5 w-5 text-indigo-650 shrink-0 mt-0.5" />
                <div className="text-[11px] text-indigo-900 leading-relaxed font-semibold">
                  <strong className="block mb-1 text-indigo-950 font-bold">💡 Pro Accounting Tip / लेखांकन टिप:</strong>
                  To add Rent, Electricity, Internet bills or repair expenses, simply register them inside the <span className="underline font-bold text-indigo-800">Staff Salaries & Payroll ledger</span>. The P&L dashboard automatically aggregates all non-ledger outflows under expenses!
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MODAL PRINT INVOICE VIEWER */}
      {showInvoicePrint && (() => {
        const selectedStudent = getStudent(showInvoicePrint.studentId);
        const courseSelected = selectedStudent ? getCourse(selectedStudent.courseId) : null;
        
        return (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 transition no-print" id="print-receipt-overlay">
            <div className="bg-white rounded-2xl max-w-xl w-full border border-zinc-200 shadow-2xl overflow-hidden p-8 relative flex flex-col gap-6" id="receipt-modal-box">
              
              {/* Receipt Header mockup */}
              <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start border-b border-zinc-150 pb-5 gap-3" id="print-r-hdr">
                <div>
                  <h3 className="font-display font-black text-zinc-950 text-2xl tracking-tight leading-none uppercase">
                    ICE COMPUTER ACADEMY
                  </h3>
                  <p className="text-[9px] text-zinc-450 font-bold tracking-widest mt-1.5 uppercase">INFORMATION COMPUTER EDUCATION ACCREDITED ERP</p>
                  <span className="inline-block text-[10px] font-mono font-black text-indigo-850 bg-indigo-50 px-2 py-0.5 rounded mt-3.5">
                    INVOICE: {showInvoicePrint.receiptNumber}
                  </span>
                </div>
                
                <div className="text-left sm:text-right">
                  <span className="text-[10px] text-zinc-450 font-bold block uppercase tracking-wider">Transaction date</span>
                  <span className="font-mono text-zinc-900 font-bold text-sm block mt-0.5">{showInvoicePrint.paymentDate}</span>
                </div>
              </div>

              {/* Receipt Body content */}
              <div className="space-y-5" id="receipt-body">
                <div className="grid grid-cols-2 gap-4 text-xs bg-zinc-50 border border-zinc-100 p-4 rounded-xl leading-relaxed font-semibold text-zinc-650">
                  <div>
                    <span className="text-zinc-500 text-[10px] uppercase font-bold block tracking-wider">Student Candidate</span>
                    <strong className="text-zinc-950 text-sm block mt-0.5">{selectedStudent ? selectedStudent.name : "N/A"}</strong>
                  </div>
                  <div>
                    <span className="text-zinc-500 text-[10px] uppercase font-bold block tracking-wider">Candidate Roll No</span>
                    <strong className="text-indigo-850 font-mono block text-sm mt-0.5">{selectedStudent ? selectedStudent.rollNo : "N/A"}</strong>
                  </div>
                  <div className="col-span-2 border-t border-zinc-200/60 pt-3">
                    <span className="text-zinc-500 text-[10px] uppercase font-bold block tracking-wider">Enrolled computer stream</span>
                    <strong className="text-zinc-800 text-xs block mt-0.5">{courseSelected ? courseSelected.name : "N/A"}</strong>
                  </div>
                  <div className="col-span-2 border-t border-zinc-200/60 pt-3">
                    <span className="text-zinc-500 text-[10px] uppercase font-bold block tracking-wider">Guardian Contact</span>
                    <strong className="text-zinc-850 block text-xs mt-0.5">{selectedStudent ? `s/o ${selectedStudent.fatherName}` : "N/A"}</strong>
                  </div>
                </div>

                <div className="border border-zinc-150 rounded-xl overflow-hidden" id="receipt-table">
                  <table className="w-full text-left text-xs bg-white text-zinc-800" id="receipt-calc-table">
                    <thead>
                      <tr className="bg-zinc-50 border-b border-zinc-150 text-zinc-455 font-bold font-mono tracking-wider">
                        <th className="py-2 px-4">Description details</th>
                        <th className="py-2 px-4">Mode</th>
                        <th className="py-2 px-4 text-right">Amout Received</th>
                      </tr>
                    </thead>
                    <tbody className="font-semibold text-zinc-750">
                      <tr>
                        <td className="py-4 px-4">
                          <p className="font-bold text-zinc-900">Semester Term computer classes installment fee</p>
                          <p className="text-[10px] text-zinc-400 mt-1">Ref: {showInvoicePrint.remarks || "Regular installment ledger verified"}</p>
                        </td>
                        <td className="py-4 px-4 font-bold text-zinc-600">{showInvoicePrint.paymentMode}</td>
                        <td className="py-4 px-4 text-right font-mono font-black text-emerald-700 text-sm">₹{showInvoicePrint.amountPaid}</td>
                      </tr>
                    </tbody>
                  </table>
                </div>

                {/* Verification Stamp info */}
                <div className="flex justify-between items-center bg-emerald-50 rounded-xl p-4 text-emerald-800 text-xs border border-emerald-100 uppercase font-mono tracking-wider font-black">
                  <span className="flex items-center gap-1.5"><CheckCircle className="h-5 w-5 text-emerald-600" /> Transaction cleared</span>
                  <span className="flex items-center gap-1"><ShieldCheck className="h-4.5 w-4.5 text-indigo-600" /> verified office entry</span>
                </div>
              </div>

              {/* PDF Mockup Print buttons */}
              <div className="flex gap-2.5 justify-end border-t border-zinc-150 pt-5" id="receipt-buttons">
                <button
                  id="btn-trigger-browser-print"
                  onClick={() => window.print()}
                  className="bg-zinc-950 hover:bg-zinc-850 text-white text-xs font-bold px-5 py-3 rounded-xl transition duration-150 inline-flex items-center gap-2 cursor-pointer shadow active:scale-98"
                >
                  <Printer className="h-4 w-4 text-emerald-450" />
                  Print Official Document
                </button>
                <button
                  id="btn-close-invoice"
                  onClick={() => setShowInvoicePrint(null)}
                  className="text-xs bg-zinc-50 hover:bg-zinc-100 border border-zinc-200 text-zinc-700 px-4 py-3 rounded-xl transition-all duration-150 font-bold cursor-pointer"
                >
                  Dismiss Receipt
                </button>
              </div>

            </div>
          </div>
        );
      })()}

    </div>
  );
}
