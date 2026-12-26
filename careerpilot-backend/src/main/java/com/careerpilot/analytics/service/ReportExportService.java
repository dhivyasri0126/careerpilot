package com.careerpilot.analytics.service;

import com.careerpilot.analytics.dto.AnalyticsDtos.*;
import org.apache.pdfbox.pdmodel.PDDocument;
import org.apache.pdfbox.pdmodel.PDPage;
import org.apache.pdfbox.pdmodel.PDPageContentStream;
import org.apache.pdfbox.pdmodel.common.PDRectangle;
import org.apache.pdfbox.pdmodel.font.PDType1Font;
import org.apache.pdfbox.pdmodel.font.Standard14Fonts;
import org.apache.poi.ss.usermodel.*;
import org.apache.poi.xssf.usermodel.XSSFWorkbook;
import org.springframework.stereotype.Service;

import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.util.List;

@Service
public class ReportExportService {

    public byte[] generateBatchExcel(AdvancedStaffReportDto report) {
        try (Workbook wb = new XSSFWorkbook(); ByteArrayOutputStream out = new ByteArrayOutputStream()) {
            CellStyle headerStyle = createHeaderStyle(wb);

            // Sheet 1: Students
            Sheet students = wb.createSheet("Students");
            String[] cols = {
                    "Student ID", "Name", "Email", "Department", "Batch",
                    "LeetCode", "GFG", "HackerRank", "Total Coding",
                    "Easy", "Medium", "Hard",
                    "Assigned Tasks", "Completed Tasks", "Overdue Tasks", "Task Completion %",
                    "Aptitude %", "Technical %", "Coding Assess %", "Interview %",
                    "Materials Completed", "Overall Score", "Readiness", "Needs Guidance"
            };
            writeHeaderRow(students, cols, headerStyle);
            int r = 1;
            for (StudentComprehensiveAnalysisDto s : report.allStudents()) {
                Row row = students.createRow(r++);
                int c = 0;
                row.createCell(c++).setCellValue(s.studentId());
                row.createCell(c++).setCellValue(safe(s.studentName()));
                row.createCell(c++).setCellValue(safe(s.studentEmail()));
                row.createCell(c++).setCellValue(safe(s.department()));
                row.createCell(c++).setCellValue(s.graduationYear() != null ? String.valueOf(s.graduationYear()) : "");
                row.createCell(c++).setCellValue(s.leetcodeSolved());
                row.createCell(c++).setCellValue(s.gfgSolved());
                row.createCell(c++).setCellValue(s.hackerrankSolved());
                row.createCell(c++).setCellValue(s.totalCodingSolved());
                row.createCell(c++).setCellValue(s.easySolved());
                row.createCell(c++).setCellValue(s.mediumSolved());
                row.createCell(c++).setCellValue(s.hardSolved());
                row.createCell(c++).setCellValue(s.assignedTasks());
                row.createCell(c++).setCellValue(s.completedTasks());
                row.createCell(c++).setCellValue(s.overdueTasks());
                row.createCell(c++).setCellValue(s.taskCompletionRate());
                setNullableNum(row.createCell(c++), s.aptitudeScore());
                setNullableNum(row.createCell(c++), s.technicalScore());
                setNullableNum(row.createCell(c++), s.codingAssessmentScore());
                setNullableNum(row.createCell(c++), s.interviewScore());
                row.createCell(c++).setCellValue(s.materialsCompleted());
                setNullableNum(row.createCell(c++), s.overallScore());
                row.createCell(c++).setCellValue(safe(s.readinessLevel()));
                row.createCell(c).setCellValue(s.needsGuidance() ? "YES" : "NO");
            }
            for (int i = 0; i < cols.length; i++) {
                students.autoSizeColumn(i);
            }

            // Sheet 2: Department Summary
            writeGroupSheet(wb, "By Department", report.departmentBreakdown(), headerStyle);
            // Sheet 3: Batch Summary
            writeGroupSheet(wb, "By Batch", report.batchBreakdown(), headerStyle);

            wb.write(out);
            return out.toByteArray();
        } catch (IOException ex) {
            throw new IllegalStateException("Failed to generate Excel report", ex);
        }
    }

    public byte[] generateStudentExcel(StudentComprehensiveAnalysisDto s) {
        try (Workbook wb = new XSSFWorkbook(); ByteArrayOutputStream out = new ByteArrayOutputStream()) {
            CellStyle headerStyle = createHeaderStyle(wb);
            Sheet summary = wb.createSheet("Performance Report");
            writeHeaderRow(summary, new String[]{"Metric", "Value"}, headerStyle);
            int r = 1;
            addKv(summary, r++, "Student Name", safe(s.studentName()));
            addKv(summary, r++, "Email", safe(s.studentEmail()));
            addKv(summary, r++, "Department", safe(s.department()));
            addKv(summary, r++, "Graduation Year", s.graduationYear() != null ? String.valueOf(s.graduationYear()) : "N/A");
            addKv(summary, r++, "LeetCode Solved", String.valueOf(s.leetcodeSolved()));
            addKv(summary, r++, "GeeksforGeeks Solved", String.valueOf(s.gfgSolved()));
            addKv(summary, r++, "HackerRank Solved", String.valueOf(s.hackerrankSolved()));
            addKv(summary, r++, "Total Coding Solved", String.valueOf(s.totalCodingSolved()));
            addKv(summary, r++, "Tasks Completed / Assigned", s.completedTasks() + " / " + s.assignedTasks());
            addKv(summary, r++, "Overdue Tasks", String.valueOf(s.overdueTasks()));
            addKv(summary, r++, "Aptitude Score", formatPct(s.aptitudeScore()));
            addKv(summary, r++, "Technical Score", formatPct(s.technicalScore()));
            addKv(summary, r++, "Coding Assessment Score", formatPct(s.codingAssessmentScore()));
            addKv(summary, r++, "Interview Score", formatPct(s.interviewScore()));
            addKv(summary, r++, "Overall Readiness Score", formatPct(s.overallScore()));
            addKv(summary, r++, "Readiness Level", safe(s.readinessLevel()));
            summary.autoSizeColumn(0);
            summary.autoSizeColumn(1);

            Sheet recs = wb.createSheet("Skill Gaps & Recommendations");
            writeHeaderRow(recs, new String[]{"Area", "Severity", "Reason", "Recommendation"}, headerStyle);
            int rr = 1;
            for (SkillRecommendationDto rec : s.recommendations()) {
                Row row = recs.createRow(rr++);
                row.createCell(0).setCellValue(safe(rec.area()));
                row.createCell(1).setCellValue(safe(rec.severity()));
                row.createCell(2).setCellValue(safe(rec.reason()));
                row.createCell(3).setCellValue(safe(rec.recommendation()));
            }
            for (int i = 0; i < 4; i++) recs.autoSizeColumn(i);

            wb.write(out);
            return out.toByteArray();
        } catch (IOException ex) {
            throw new IllegalStateException("Failed to generate student Excel report", ex);
        }
    }

    public byte[] generateBatchPdf(AdvancedStaffReportDto report) {
        try (PDDocument doc = new PDDocument(); ByteArrayOutputStream out = new ByteArrayOutputStream()) {
            PDPage page = new PDPage(PDRectangle.A4);
            doc.addPage(page);
            PDPageContentStream cs = new PDPageContentStream(doc, page);
            PDType1Font bold = new PDType1Font(Standard14Fonts.FontName.HELVETICA_BOLD);
            PDType1Font regular = new PDType1Font(Standard14Fonts.FontName.HELVETICA);

            float y = 790f;
            y = writeLine(cs, bold, 16, 45, y, "CareerPilot - Staff Placement Preparation Report");
            y = writeLine(cs, regular, 10, 45, y - 6, "Generated: " + report.generatedAt().toString());
            y -= 10;

            y = writeLine(cs, bold, 12, 45, y, "Summary Metrics");
            y = writeLine(cs, regular, 10, 55, y, "Total Students: " + report.totalStudents()
                    + "   |   Total Coding Solved: " + report.totalCodingSolved()
                    + "   |   Avg Coding/Student: " + report.avgCodingSolved());
            y = writeLine(cs, regular, 10, 55, y, "Avg Task Completion: " + report.avgTaskCompletionRate() + "%"
                    + "   |   Overdue Tasks: " + report.totalOverdueTasks()
                    + "   |   Materials Completed: " + report.totalMaterialsCompleted());
            y = writeLine(cs, regular, 10, 55, y, "Avg Aptitude: " + formatPct(report.avgAptitudeScore())
                    + "   |   Avg Technical: " + formatPct(report.avgTechnicalScore())
                    + "   |   Avg Interview: " + formatPct(report.avgInterviewScore()));
            y -= 10;

            y = writeLine(cs, bold, 12, 45, y, "Student Breakdown");
            y = writeLine(cs, bold, 8, 45, y, "Name                         Dept       Batch  Coding  Task%   Overall  Status");

            for (StudentComprehensiveAnalysisDto s : report.allStudents()) {
                if (y < 60) {
                    cs.close();
                    page = new PDPage(PDRectangle.A4);
                    doc.addPage(page);
                    cs = new PDPageContentStream(doc, page);
                    y = 790f;
                }
                String line = String.format("%-28s %-10s %-6s %-7d %-7.1f %-8s %s",
                        truncate(safe(s.studentName()), 26),
                        truncate(safe(s.department()), 9),
                        s.graduationYear() != null ? s.graduationYear() : "-",
                        s.totalCodingSolved(),
                        s.taskCompletionRate(),
                        formatPct(s.overallScore()),
                        s.readinessLevel());
                y = writeLine(cs, regular, 8, 45, y, line);
            }

            cs.close();
            doc.save(out);
            return out.toByteArray();
        } catch (IOException ex) {
            throw new IllegalStateException("Failed to generate PDF report", ex);
        }
    }

    public byte[] generateStudentPdf(StudentComprehensiveAnalysisDto s) {
        try (PDDocument doc = new PDDocument(); ByteArrayOutputStream out = new ByteArrayOutputStream()) {
            PDPage page = new PDPage(PDRectangle.A4);
            doc.addPage(page);
            PDPageContentStream cs = new PDPageContentStream(doc, page);
            PDType1Font bold = new PDType1Font(Standard14Fonts.FontName.HELVETICA_BOLD);
            PDType1Font regular = new PDType1Font(Standard14Fonts.FontName.HELVETICA);

            float y = 790f;
            y = writeLine(cs, bold, 16, 45, y, "CareerPilot - Individual Student Performance Report");
            y = writeLine(cs, bold, 12, 45, y - 6, safe(s.studentName()) + " (" + safe(s.studentEmail()) + ")");
            y = writeLine(cs, regular, 10, 45, y, "Department: " + safe(s.department())
                    + "   |   Batch: " + (s.graduationYear() != null ? s.graduationYear() : "N/A")
                    + "   |   Readiness: " + safe(s.readinessLevel()));
            y -= 10;

            y = writeLine(cs, bold, 12, 45, y, "Coding Platforms");
            y = writeLine(cs, regular, 10, 55, y, "LeetCode: " + s.leetcodeSolved()
                    + "   |   GeeksforGeeks: " + s.gfgSolved()
                    + "   |   HackerRank: " + s.hackerrankSolved()
                    + "   |   Total: " + s.totalCodingSolved());
            y = writeLine(cs, regular, 10, 55, y, "Easy: " + s.easySolved()
                    + "   |   Medium: " + s.mediumSolved()
                    + "   |   Hard: " + s.hardSolved());
            y -= 8;

            y = writeLine(cs, bold, 12, 45, y, "Tasks & Assessments");
            y = writeLine(cs, regular, 10, 55, y, "Tasks Completed: " + s.completedTasks() + " / " + s.assignedTasks()
                    + " (" + s.taskCompletionRate() + "%)   |   Overdue: " + s.overdueTasks());
            y = writeLine(cs, regular, 10, 55, y, "Aptitude: " + formatPct(s.aptitudeScore())
                    + "   |   Technical: " + formatPct(s.technicalScore())
                    + "   |   Coding Round: " + formatPct(s.codingAssessmentScore())
                    + "   |   HR/Interview: " + formatPct(s.interviewScore()));
            y = writeLine(cs, regular, 10, 55, y, "Overall Readiness Score: " + formatPct(s.overallScore())
                    + "   |   Learning Materials Completed: " + s.materialsCompleted() + " / " + s.materialsAssigned());
            y -= 10;

            y = writeLine(cs, bold, 12, 45, y, "Weak Areas & Personalized Recommendations");
            if (s.recommendations().isEmpty()) {
                y = writeLine(cs, regular, 10, 55, y, "No critical gaps identified from current recorded data.");
            } else {
                for (SkillRecommendationDto rec : s.recommendations()) {
                    if (y < 70) break;
                    y = writeLine(cs, bold, 10, 55, y, "[" + rec.severity() + "] " + safe(rec.area()));
                    y = writeLine(cs, regular, 9, 65, y, "Reason: " + truncate(safe(rec.reason()), 95));
                    y = writeLine(cs, regular, 9, 65, y, "Action: " + truncate(safe(rec.recommendation()), 95));
                    y -= 4;
                }
            }

            cs.close();
            doc.save(out);
            return out.toByteArray();
        } catch (IOException ex) {
            throw new IllegalStateException("Failed to generate student PDF report", ex);
        }
    }

    private void writeGroupSheet(Workbook wb, String sheetName, List<GroupSummaryDto> groups, CellStyle headerStyle) {
        Sheet sheet = wb.createSheet(sheetName);
        String[] cols = {"Group", "Students", "Avg Coding Solved", "Avg Task %", "Avg Aptitude %", "Avg Technical %", "Avg Interview %", "Avg Overall", "Needs Guidance"};
        writeHeaderRow(sheet, cols, headerStyle);
        int r = 1;
        for (GroupSummaryDto g : groups) {
            Row row = sheet.createRow(r++);
            row.createCell(0).setCellValue(safe(g.groupKey()));
            row.createCell(1).setCellValue(g.studentCount());
            row.createCell(2).setCellValue(g.avgCodingSolved());
            row.createCell(3).setCellValue(g.avgTaskCompletionRate());
            setNullableNum(row.createCell(4), g.avgAptitudeScore());
            setNullableNum(row.createCell(5), g.avgTechnicalScore());
            setNullableNum(row.createCell(6), g.avgInterviewScore());
            setNullableNum(row.createCell(7), g.avgOverallScore());
            row.createCell(8).setCellValue(g.studentsNeedingGuidance());
        }
        for (int i = 0; i < cols.length; i++) sheet.autoSizeColumn(i);
    }

    private CellStyle createHeaderStyle(Workbook wb) {
        CellStyle style = wb.createCellStyle();
        Font font = wb.createFont();
        font.setBold(true);
        style.setFont(font);
        return style;
    }

    private void writeHeaderRow(Sheet sheet, String[] cols, CellStyle style) {
        Row row = sheet.createRow(0);
        for (int i = 0; i < cols.length; i++) {
            Cell cell = row.createCell(i);
            cell.setCellValue(cols[i]);
            cell.setCellStyle(style);
        }
    }

    private void addKv(Sheet sheet, int rowIdx, String key, String value) {
        Row row = sheet.createRow(rowIdx);
        row.createCell(0).setCellValue(key);
        row.createCell(1).setCellValue(value);
    }

    private void setNullableNum(Cell cell, Double val) {
        if (val != null) {
            cell.setCellValue(val);
        } else {
            cell.setCellValue("N/A");
        }
    }

    private float writeLine(PDPageContentStream cs, PDType1Font font, int size, float x, float y, String text) throws IOException {
        cs.beginText();
        cs.setFont(font, size);
        cs.newLineAtOffset(x, y);
        cs.showText(sanitizePdf(text));
        cs.endText();
        return y - (size + 5);
    }

    private String sanitizePdf(String input) {
        if (input == null) return "";
        return input.replaceAll("[^\\x20-\\x7E]", " ");
    }

    private String safe(String v) {
        return v == null ? "" : v;
    }

    private String formatPct(Double v) {
        return v == null ? "N/A" : v + "%";
    }

    private String truncate(String s, int max) {
        if (s == null) return "";
        return s.length() > max ? s.substring(0, max - 3) + "..." : s;
    }
}
