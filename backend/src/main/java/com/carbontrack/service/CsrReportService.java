package com.carbontrack.service;

import com.carbontrack.dto.ActivityLogDto;
import com.carbontrack.dto.CsrReportDto;
import com.carbontrack.entity.ActivityLog;
import com.carbontrack.entity.User;
import com.carbontrack.repository.ActivityLogRepository;
import com.lowagie.text.Document;
import com.lowagie.text.DocumentException;
import com.lowagie.text.Font;
import com.lowagie.text.FontFactory;
import com.lowagie.text.Paragraph;
import com.lowagie.text.Phrase;
import com.lowagie.text.pdf.PdfPCell;
import com.lowagie.text.pdf.PdfPTable;
import com.lowagie.text.pdf.PdfWriter;
import lombok.RequiredArgsConstructor;
import org.apache.commons.csv.CSVFormat;
import org.apache.commons.csv.CSVPrinter;
import org.springframework.stereotype.Service;

import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.io.StringWriter;
import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class CsrReportService {

    private final AnalyticsService analyticsService;
    private final GoalService goalService;
    private final OrgService orgService;
    private final ActivityLogRepository activityLogRepository;

    public CsrReportDto generateUserReportDto(User user, String period) {
        LocalDate end = LocalDate.now();
        LocalDate start = end.withDayOfMonth(1); // Default to current month
        String periodString = start.format(DateTimeFormatter.ofPattern("MMM yyyy"));

        List<ActivityLog> logs = activityLogRepository.findByUserIdAndLogDateBetweenOrderByLogDateDesc(user.getId(), start, end);
        List<ActivityLogDto> logDtos = logs.stream().map(log -> ActivityLogDto.builder()
                .id(log.getId())
                .category(log.getCategory().name())
                .activityType(log.getActivityType())
                .quantity(log.getQuantity())
                .unit(log.getUnit())
                .logDate(log.getLogDate())
                .calculatedCo2e(log.getCalculatedCo2e())
                .build()).collect(Collectors.toList());

        return CsrReportDto.builder()
                .username(user.getUsername())
                .email("N/A")
                .organizationName(user.getOrganization() != null ? user.getOrganization().getName() : "None")
                .role(user.getRole().name())
                .reportDate(LocalDate.now().toString())
                .reportingPeriod(periodString)
                .analyticsSummary(analyticsService.getSummary(user))
                .weeklyTrend(analyticsService.getWeeklyTrend(user))
                .activeGoals(goalService.getGoals(user))
                .activityLogs(logDtos)
                .orgSummary(null)
                .build();
    }

    public CsrReportDto generateOrgReportDto(User user, Long orgId, String period) {
        if (user.getOrganization() == null || !user.getOrganization().getId().equals(orgId)) {
            throw new IllegalArgumentException("User does not belong to this organization");
        }
        if (!"ORG_ADMIN".equals(user.getRole().name())) {
            throw new IllegalArgumentException("Only ORG_ADMIN can generate org reports");
        }

        CsrReportDto report = generateUserReportDto(user, period);
        report.setOrgSummary(orgService.getOrgSummary(user));

        // Get all org logs
        LocalDate end = LocalDate.now();
        LocalDate start = end.withDayOfMonth(1);
        List<ActivityLog> logs = activityLogRepository.findByUserOrganizationIdAndLogDateBetweenOrderByLogDateDesc(orgId, start, end);
        List<ActivityLogDto> logDtos = logs.stream().map(log -> ActivityLogDto.builder()
                .id(log.getId())
                .category(log.getCategory().name())
                .activityType(log.getActivityType())
                .quantity(log.getQuantity())
                .unit(log.getUnit())
                .logDate(log.getLogDate())
                .calculatedCo2e(log.getCalculatedCo2e())
                .build()).collect(Collectors.toList());
        
        report.setActivityLogs(logDtos);
        
        return report;
    }

    public byte[] generatePdf(CsrReportDto report) {
        try (ByteArrayOutputStream baos = new ByteArrayOutputStream()) {
            Document document = new Document();
            PdfWriter.getInstance(document, baos);
            document.open();

            Font titleFont = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 18);
            Font headerFont = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 14);
            Font textFont = FontFactory.getFont(FontFactory.HELVETICA, 12);

            String titleStr = report.getOrgSummary() != null ? "CarbonTrack Organizational CSR Report" : "CarbonTrack Personal CSR Report";
            Paragraph title = new Paragraph(titleStr, titleFont);
            title.setAlignment(Paragraph.ALIGN_CENTER);
            document.add(title);
            document.add(new Paragraph(" "));

            document.add(new Paragraph("Generated on: " + report.getReportDate(), textFont));
            document.add(new Paragraph("Reporting Period: " + report.getReportingPeriod(), textFont));
            document.add(new Paragraph("User: " + report.getUsername() + " (" + report.getEmail() + ")", textFont));
            document.add(new Paragraph("Organization: " + report.getOrganizationName(), textFont));
            document.add(new Paragraph(" "));

            // Analytics Summary
            if (report.getAnalyticsSummary() != null) {
                document.add(new Paragraph("Impact Summary", headerFont));
                document.add(new Paragraph("Total CO2e (Lifetime): " + report.getAnalyticsSummary().getTotalCo2e() + " kg", textFont));
                if (report.getAnalyticsSummary().getMomComparison() != null) {
                    document.add(new Paragraph("Current Month CO2e: " + report.getAnalyticsSummary().getMomComparison().getUserValue() + " kg", textFont));
                    document.add(new Paragraph("MoM Difference: " + report.getAnalyticsSummary().getMomComparison().getPercentageDifference() + "%", textFont));
                }
                document.add(new Paragraph(" "));
                
                // Peer Benchmarking
                if (report.getAnalyticsSummary().getBenchmarking() != null) {
                    document.add(new Paragraph("Peer Benchmarking", headerFont));
                    document.add(new Paragraph("Platform Percentile: Top " + report.getAnalyticsSummary().getBenchmarking().getUserPercentile() + "%", textFont));
                    document.add(new Paragraph("Monthly Rank: " + report.getAnalyticsSummary().getBenchmarking().getUserRank() + " / " + report.getAnalyticsSummary().getBenchmarking().getTotalUsers(), textFont));
                    document.add(new Paragraph(" "));
                }
                
                // Goals & Badges
                if (report.getAnalyticsSummary().getEarnedBadges() != null && !report.getAnalyticsSummary().getEarnedBadges().isEmpty()) {
                    document.add(new Paragraph("Earned Badges", headerFont));
                    document.add(new Paragraph(String.join(", ", report.getAnalyticsSummary().getEarnedBadges()), textFont));
                    document.add(new Paragraph(" "));
                }
            }

            if (report.getActiveGoals() != null && !report.getActiveGoals().isEmpty()) {
                document.add(new Paragraph("Active Goals", headerFont));
                for (var goal : report.getActiveGoals()) {
                    document.add(new Paragraph("- " + goal.getTargetCategory() + ": Target " + goal.getTargetValue() + " kg (Current: " + goal.getCurrentValue() + " kg) - " + goal.getStatus(), textFont));
                }
                document.add(new Paragraph(" "));
            }

            // Org Summary
            if (report.getOrgSummary() != null) {
                document.add(new Paragraph("Organizational View", headerFont));
                document.add(new Paragraph("Total Org CO2e this month: " + report.getOrgSummary().getTotalCo2e() + " kg", textFont));
                document.add(new Paragraph("Member Count: " + report.getOrgSummary().getMemberCount(), textFont));
                document.add(new Paragraph(" "));
            }

            // Activity Logs Table
            document.add(new Paragraph("Activity Logs", headerFont));
            document.add(new Paragraph(" "));
            
            PdfPTable table = new PdfPTable(6);
            table.setWidthPercentage(100);
            String[] headers = {"Date", "Category", "Activity", "Quantity", "Unit", "CO2e (kg)"};
            for (String h : headers) {
                PdfPCell cell = new PdfPCell(new Phrase(h, FontFactory.getFont(FontFactory.HELVETICA_BOLD, 10)));
                table.addCell(cell);
            }

            for (ActivityLogDto log : report.getActivityLogs()) {
                table.addCell(new Phrase(log.getLogDate() != null ? log.getLogDate().toString() : "", FontFactory.getFont(FontFactory.HELVETICA, 10)));
                table.addCell(new Phrase(log.getCategory(), FontFactory.getFont(FontFactory.HELVETICA, 10)));
                table.addCell(new Phrase(log.getActivityType(), FontFactory.getFont(FontFactory.HELVETICA, 10)));
                table.addCell(new Phrase(log.getQuantity() != null ? log.getQuantity().toString() : "0", FontFactory.getFont(FontFactory.HELVETICA, 10)));
                table.addCell(new Phrase(log.getUnit(), FontFactory.getFont(FontFactory.HELVETICA, 10)));
                table.addCell(new Phrase(log.getCalculatedCo2e() != null ? String.format("%.2f", log.getCalculatedCo2e()) : "0", FontFactory.getFont(FontFactory.HELVETICA, 10)));
            }
            document.add(table);

            document.close();
            return baos.toByteArray();
        } catch (DocumentException | IOException e) {
            throw new RuntimeException("Error generating PDF report", e);
        }
    }

    public byte[] generateCsv(CsrReportDto report) {
        try (StringWriter sw = new StringWriter();
             CSVPrinter csvPrinter = new CSVPrinter(sw, CSVFormat.DEFAULT.builder().setHeader("Date", "Category", "Activity", "Quantity", "Unit", "CO2e_kg").build())) {
             
            for (ActivityLogDto log : report.getActivityLogs()) {
                csvPrinter.printRecord(
                    log.getLogDate(),
                    log.getCategory(),
                    log.getActivityType(),
                    log.getQuantity(),
                    log.getUnit(),
                    log.getCalculatedCo2e()
                );
            }
            csvPrinter.flush();
            return sw.toString().getBytes();
        } catch (IOException e) {
            throw new RuntimeException("Error generating CSV report", e);
        }
    }
}
