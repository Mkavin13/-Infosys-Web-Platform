package com.carbontrack.controller;

import com.carbontrack.dto.CsrReportDto;
import com.carbontrack.entity.User;
import com.carbontrack.service.CsrReportService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.time.LocalDate;
import java.time.format.DateTimeFormatter;

@RestController
@RequestMapping("/api/reports/csr")
@RequiredArgsConstructor
public class CsrReportController {

    private final CsrReportService csrReportService;

    @GetMapping
    public ResponseEntity<byte[]> getUserReport(
            @AuthenticationPrincipal User user,
            @RequestParam(defaultValue = "pdf") String format,
            @RequestParam(defaultValue = "monthly") String period) {

        CsrReportDto report = csrReportService.generateUserReportDto(user, period);
        String yyyyMM = LocalDate.now().format(DateTimeFormatter.ofPattern("yyyy-MM"));
        String filename = "CSR_Report_" + user.getUsername() + "_" + yyyyMM;

        return generateResponse(report, format, filename);
    }

    @GetMapping("/org/{orgId}")
    public ResponseEntity<byte[]> getOrgReport(
            @AuthenticationPrincipal User user,
            @PathVariable Long orgId,
            @RequestParam(defaultValue = "pdf") String format,
            @RequestParam(defaultValue = "monthly") String period) {

        CsrReportDto report = csrReportService.generateOrgReportDto(user, orgId, period);
        String yyyyMM = LocalDate.now().format(DateTimeFormatter.ofPattern("yyyy-MM"));
        String orgName = report.getOrganizationName().replaceAll("\\s+", "_");
        String filename = "CSR_Report_org_" + orgName + "_" + yyyyMM;

        return generateResponse(report, format, filename);
    }

    private ResponseEntity<byte[]> generateResponse(CsrReportDto report, String format, String filenameBase) {
        if ("csv".equalsIgnoreCase(format)) {
            byte[] csvBytes = csrReportService.generateCsv(report);
            return ResponseEntity.ok()
                    .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"" + filenameBase + ".csv\"")
                    .contentType(MediaType.parseMediaType("text/csv"))
                    .body(csvBytes);
        } else {
            byte[] pdfBytes = csrReportService.generatePdf(report);
            return ResponseEntity.ok()
                    .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"" + filenameBase + ".pdf\"")
                    .contentType(MediaType.APPLICATION_PDF)
                    .body(pdfBytes);
        }
    }
}
