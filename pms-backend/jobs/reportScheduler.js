// ✅ for automated/scheduled tasks (optional)
import cron from "node-cron";
import reportService from "../services/reportService.js";
import { generatePDF } from "../utils/exportPDF.js";
import { sendEmail } from "../utils/emailService.js";
import fs from "fs";
import path from "path";

// Make sure the reports directory exists
const reportDir = path.resolve("./reports");
if (!fs.existsSync(reportDir)) fs.mkdirSync(reportDir);

/**
 * Schedule: every Monday at 8:00 AM
 * Syntax: second minute hour day month weekday
 */
cron.schedule("0 8 * * 1", async() => {
    console.log("🕒 Running Weekly Project Report Scheduler...");

    try {
        // 1️⃣ Fetch data
        const projectData = await reportService.projectReport();
        const taskData = await reportService.taskReport();

        // 2️⃣ Generate PDFs
        const projectPDF = await generatePDF(projectData, "weekly_project_report");
        const taskPDF = await generatePDF(taskData, "weekly_task_report");

        // 3️⃣ Send emails
        await sendEmail(
            ["admin@pms.com", "manager@pms.com"], // You can load recipients from DB too
            "Weekly Project & Task Reports",
            "Attached are the latest project and task reports from the Project Management System.", [
                path.resolve("./reports/weekly_project_report.pdf"),
                path.resolve("./reports/weekly_task_report.pdf")
            ]
        );

        console.log("✅ Weekly reports generated and emailed successfully!");
    } catch (error) {
        console.error("❌ Error sending weekly reports:", error.message);
    }
});