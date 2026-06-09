import express from "express";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";
import path from "path";

import { initializeDatabase, closeDatabase } from "./src/db/index";
import {
  errorHandler,
  notFound,
  requestLogger,
  sendSuccess,
  sendError,
} from "./src/middleware/errorHandler";

// Import routes
import coursesAndBatchesRoutes from "./src/routes/coursesAndBatches";
import studentsRoutes from "./src/routes/students";
import attendanceAndReceiptsRoutes from "./src/routes/attendanceAndReceipts";
import teachersAndPCsRoutes from "./src/routes/teachersAndPCs";
import teacherAttendanceRoutes from "./src/routes/teacherAttendance";
import analyticsRoutes from "./src/routes/analytics";

dotenv.config();

const app = express();
app.use(express.json());
app.use(requestLogger);

const PORT = process.env.PORT || 3000;

// Initialize database
initializeDatabase();

// Initialize Gemini client
const initGemini = () => {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === "MY_GEMINI_API_KEY") {
    console.warn(
      "WARNING: GEMINI_API_KEY environment variable is not set correctly. AI features may fall back to local mock responses."
    );
    return null;
  }
  return new GoogleGenAI({
    apiKey: apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
};

const ai = initGemini();
const GEMINI_MODEL = "gemini-3.5-flash";

// ==================== MAIN ROUTES ====================

// Health check
app.get("/api/health", (req, res) => {
  sendSuccess(res, { status: "ok", timestamp: new Date().toISOString() });
});

// ==================== REGISTERED ROUTES ====================
app.use("/api", coursesAndBatchesRoutes);
app.use("/api", studentsRoutes);
app.use("/api", attendanceAndReceiptsRoutes);
app.use("/api", teachersAndPCsRoutes);
app.use("/api", teacherAttendanceRoutes);
app.use("/api", analyticsRoutes);

// ==================== AI ENDPOINTS ====================

// AI Certificate Generator
app.post("/api/ai/certificate", async (req, res, next) => {
  try {
    const { studentName, courseName, subjects, grades, attendancePercent } =
      req.body;

    if (!ai) {
      const mockRating =
        (grades.theory + grades.practical) / 2 > 85 ? "Excellent" : "Very Good";
      return sendSuccess(res, {
        evaluation: `Student ${studentName} successfully demonstrated technical aptitude during the course. Regular attendance rate of ${attendancePercent}% was recorded.`,
        letter: `Dear Employer,\n\nWe present ${studentName} who completed our master ${courseName} with an overall grading level of ${mockRating}%. We highly vouch for their workspace readiness.\n\nSincerely,\nDirector of Computer Education`,
        courseCareerMatch:
          "Information Systems, Spreadsheet Analytics, and Modern IT Services.",
      });
    }

    try {
      const prompt = `
        You are the Academic Director of "ICE Computer Academy". Write a highly professional and encouraging official student career recommendation and technical performance summary.
        
        Details:
        - Student Name: ${studentName}
        - Course Taken: ${courseName}
        - Curriculums covered: ${JSON.stringify(subjects)}
        - Grades obtained: Theory: ${grades.theory}/100, Practical: ${grades.practical}/100, Viva: ${grades.viva}/100
        - Student Attendance: ${attendancePercent}%
        
        Provide a response strictly in JSON format. The response should contain exactly these fields:
        - "evaluation": A precise 2-3 sentence technical evaluation of the student's mastery, noting their attendance and practical expertise.
        - "letter": A beautifully worded, formal Letter of Recommendation that the student can present to prospective software / accounts employers, highlighting their readiness. Mentioning actual key topics they learned like ${subjects
          .slice(0, 3)
          .join(", ")}.
        - "courseCareerMatch": A list of 3-4 suitable career roles (e.g. Accounts Executive, Frontend UI Developer, IT Operations Assistant) that match this student profile and skills.
      `;

      const response = await ai.models.generateContent({
        model: GEMINI_MODEL,
        contents: prompt,
        config: {
          responseMimeType: "application/json",
        },
      });

      const textOutput = response.text || "{}";
      sendSuccess(res, JSON.parse(textOutput));
    } catch (error: any) {
      console.error("Gemini certificate helper failed:", error);
      sendError(
        res,
        "Failed to generate recommendation via AI. Please check server logs.",
        500
      );
    }
  } catch (error) {
    next(error);
  }
});

// AI Career Counselor
app.post("/api/ai/counsel", async (req, res, next) => {
  try {
    const { query, studentContext } = req.body;

    if (!ai) {
      return sendSuccess(res, {
        answer:
          "The AI Counselor is currently in Offline Mode. However, for computer students, practicing typing speed to 40+ WPM and learning essential coding tools (Excel formulas, Python loops, CSS layouts) are the best pathways to entry jobs!",
      });
    }

    try {
      const prompt = `
        You are "Sir Dev", the resident AI Academic Counselor at ICE Computer Academy. Provide immediate, friendly, and practical guidance in English (with brief hindi/hinglish friendly vibes like "Aap", "Bhai" if requested, but professional) to computer/IT students.
        
        Student context:
        ${studentContext ? JSON.stringify(studentContext) : "A prospective computer class student looking for a suitable IT path."}
        
        Student Query: "${query}"
        
        Give a direct, realistic 3-paragraph advice that is incredibly motivating and focuses strictly on career readiness, online platforms, coding tools, and job market updates.
      `;

      const response = await ai.models.generateContent({
        model: GEMINI_MODEL,
        contents: prompt,
      });

      sendSuccess(res, { answer: response.text || "" });
    } catch (error: any) {
      console.error("Gemini counsel failed:", error);
      sendError(
        res,
        "Failed to generate counseling response. Please check server logs.",
        500
      );
    }
  } catch (error) {
    next(error);
  }
});

// ==================== VITE + FRONTEND ====================

const __filename = new URL(import.meta.url).pathname;
const __dirname = path.dirname(__filename);

let vite: any;

if (process.env.NODE_ENV === "production") {
  app.use(express.static("dist/client"));
  app.get("*", (req, res) => {
    res.sendFile(path.join(__dirname, "dist/client/index.html"));
  });
} else {
  vite = await createViteServer({
    server: { middlewareMode: true },
    appType: "spa",
  });

  app.use(vite.middlewares);

  app.get("*", (req, res) => {
    res.type("text/html");
    res.send(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>ICE Computer Academy</title>
          <script type="module" src="/src/main.tsx"></script>
        </head>
        <body>
          <div id="root"></div>
        </body>
      </html>
    `);
  });
}

// ==================== ERROR HANDLING ====================
app.use(notFound);
app.use(errorHandler);

// ==================== SERVER STARTUP ====================
const server = app.listen(PORT, () => {
  console.log(`\n🚀 ICE Academy Backend Server`);
  console.log(`   URL: http://localhost:${PORT}`);
  console.log(`   Mode: ${process.env.NODE_ENV || "development"}`);
  console.log(`   Database: ice_academy.db\n`);
});

// Graceful shutdown
process.on("SIGTERM", () => {
  console.log("SIGTERM signal received: closing HTTP server");
  server.close(() => {
    console.log("HTTP server closed");
    closeDatabase();
    process.exit(0);
  });
});

process.on("SIGINT", () => {
  console.log("SIGINT signal received: closing HTTP server");
  server.close(() => {
    console.log("HTTP server closed");
    closeDatabase();
    process.exit(0);
  });
});
