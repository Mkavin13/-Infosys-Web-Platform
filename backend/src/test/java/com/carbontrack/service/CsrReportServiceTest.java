package com.carbontrack.service;

import com.carbontrack.dto.AnalyticsSummaryDto;
import com.carbontrack.dto.CsrReportDto;
import com.carbontrack.dto.GoalDto;
import com.carbontrack.entity.ActivityLog;
import com.carbontrack.entity.Organization;
import com.carbontrack.entity.Role;
import com.carbontrack.entity.User;
import com.carbontrack.repository.ActivityLogRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.time.LocalDate;
import java.util.Collections;
import java.util.List;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class CsrReportServiceTest {

    @Mock
    private AnalyticsService analyticsService;

    @Mock
    private GoalService goalService;

    @Mock
    private OrgService orgService;

    @Mock
    private ActivityLogRepository activityLogRepository;

    @InjectMocks
    private CsrReportService csrReportService;

    private User testUser;
    private Organization testOrg;

    @BeforeEach
    void setUp() {
        testOrg = new Organization();
        testOrg.setId(1L);
        testOrg.setName("Test Org");

        testUser = new User();
        testUser.setId(10L);
        testUser.setUsername("testuser");
        testUser.setRole(Role.USER);
    }

    @Test
    void testGenerateUserReport_NoActivityLogs() {
        when(analyticsService.getSummary(any())).thenReturn(new AnalyticsSummaryDto());
        when(analyticsService.getWeeklyTrend(any())).thenReturn(Collections.emptyList());
        when(goalService.getGoals(any())).thenReturn(Collections.emptyList());
        when(activityLogRepository.findByUserIdAndLogDateBetweenOrderByLogDateDesc(any(), any(), any()))
                .thenReturn(Collections.emptyList());

        CsrReportDto result = csrReportService.generateUserReportDto(testUser, "monthly");

        assertNotNull(result);
        assertEquals("testuser", result.getUsername());
        assertTrue(result.getActivityLogs().isEmpty());
        assertNull(result.getOrgSummary());
    }

    @Test
    void testGenerateUserReport_WithGoals() {
        GoalDto mockGoal = new GoalDto();
        mockGoal.setTargetCategory("TRANSPORT");
        mockGoal.setTargetValue(100.0);
        when(goalService.getGoals(any())).thenReturn(List.of(mockGoal));
        when(analyticsService.getSummary(any())).thenReturn(new AnalyticsSummaryDto());
        when(analyticsService.getWeeklyTrend(any())).thenReturn(Collections.emptyList());
        when(activityLogRepository.findByUserIdAndLogDateBetweenOrderByLogDateDesc(any(), any(), any()))
                .thenReturn(Collections.emptyList());

        CsrReportDto result = csrReportService.generateUserReportDto(testUser, "monthly");

        assertNotNull(result);
        assertEquals(1, result.getActiveGoals().size());
        assertEquals("TRANSPORT", result.getActiveGoals().get(0).getTargetCategory());
    }

    @Test
    void testGenerateOrgReport_AsOrgAdmin() {
        testUser.setOrganization(testOrg);
        testUser.setRole(Role.ORG_ADMIN);

        when(analyticsService.getSummary(any())).thenReturn(new AnalyticsSummaryDto());
        when(analyticsService.getWeeklyTrend(any())).thenReturn(Collections.emptyList());
        when(goalService.getGoals(any())).thenReturn(Collections.emptyList());
        when(activityLogRepository.findByUserIdAndLogDateBetweenOrderByLogDateDesc(any(), any(), any()))
                .thenReturn(Collections.emptyList());
        when(activityLogRepository.findByUserOrganizationIdAndLogDateBetweenOrderByLogDateDesc(any(), any(), any()))
                .thenReturn(Collections.emptyList());

        CsrReportDto result = csrReportService.generateOrgReportDto(testUser, 1L, "monthly");

        assertNotNull(result);
        assertEquals("testuser", result.getUsername());
    }

    @Test
    void testGenerateOrgReport_UnauthorizedUser() {
        testUser.setOrganization(testOrg);
        testUser.setRole(Role.USER); // Not an admin

        IllegalArgumentException thrown = assertThrows(
                IllegalArgumentException.class,
                () -> csrReportService.generateOrgReportDto(testUser, 1L, "monthly")
        );
        assertEquals("Only ORG_ADMIN can generate org reports", thrown.getMessage());
    }
    
    @Test
    void testGenerateOrgReport_WrongOrg() {
        testUser.setOrganization(testOrg);
        testUser.setRole(Role.ORG_ADMIN);

        IllegalArgumentException thrown = assertThrows(
                IllegalArgumentException.class,
                () -> csrReportService.generateOrgReportDto(testUser, 2L, "monthly") // Requesting org 2
        );
        assertEquals("User does not belong to this organization", thrown.getMessage());
    }
}
