package com.carbontrack.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class CsrReportDto {
    private String username;
    private String email;
    private String organizationName;
    private String role;
    
    private String reportDate;
    private String reportingPeriod;
    
    private AnalyticsSummaryDto analyticsSummary;
    private List<WeeklyTrendDto> weeklyTrend;
    private List<GoalDto> activeGoals;
    private List<ActivityLogDto> activityLogs;
    
    private OrgSummaryDto orgSummary; // null if it's a personal report
}
