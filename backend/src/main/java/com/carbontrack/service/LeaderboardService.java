package com.carbontrack.service;

import com.carbontrack.dto.LeaderboardUserDto;
import com.carbontrack.entity.ActivityCategory;
import com.carbontrack.entity.Badge;
import com.carbontrack.entity.User;
import com.carbontrack.repository.ActivityLogRepository;
import com.carbontrack.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class LeaderboardService {

    private final ActivityLogRepository activityLogRepository;
    private final UserRepository userRepository;

    @Transactional(readOnly = true)
    // @Cacheable(value = "leaderboard", key = "'global'") // Cache key should likely include user ID if we return `isCurrentUser`
    // Removed cacheable because of personalized isCurrentUser field, or we could handle isCurrentUser in the frontend. 
    // Since we are returning isCurrentUser from backend, let's just not cache it, or cache it and set isCurrentUser dynamically.
    // For simplicity and correctness, removing cacheable for global leaderboard, or we can handle it properly.
    // Let's keep it simple and just do the logic.
    public List<LeaderboardUserDto> getGlobalLeaderboard(User currentUser) {
        LocalDate start = LocalDate.now().withDayOfMonth(1);
        LocalDate end = LocalDate.now();

        List<Object[]> rows = activityLogRepository.getLeaderboard(start, end)
                .stream().limit(50).collect(Collectors.toList());
        return mapToLeaderboardDtos(rows, currentUser);
    }

    @Transactional(readOnly = true)
    public List<LeaderboardUserDto> getOrgLeaderboard(User user) {
        // Re-fetch user to get loaded organization proxy
        User persistentUser = userRepository.findById(user.getId())
                .orElseThrow(() -> new IllegalArgumentException("User not found"));
        
        if (persistentUser.getOrganization() == null) {
            throw new IllegalArgumentException("You are not part of any organization. Ask your admin for an invite code!");
        }

        LocalDate start = LocalDate.now().withDayOfMonth(1);
        LocalDate end = LocalDate.now();

        List<Object[]> rows = activityLogRepository.getOrgLeaderboard(
                persistentUser.getOrganization().getId(), start, end)
                .stream().limit(50).collect(Collectors.toList());
        
        return mapToLeaderboardDtos(rows, user);
    }

    private List<LeaderboardUserDto> mapToLeaderboardDtos(List<Object[]> rows, User currentUser) {
        List<LeaderboardUserDto> leaderboard = new ArrayList<>();
        int rank = 1;

        for (Object[] row : rows) {
            Long userId = (Long) row[0];
            String username = (String) row[1];
            Double totalCo2e = (Double) row[2];

            if (userId == null) continue;

            // Fetch the user to get badges and organization
            User u = userRepository.findById(userId).orElse(null);
            if (u == null) continue;

            List<String> badges = u.getBadges().stream()
                    .map(Badge::getName)
                    .collect(Collectors.toList());

            if (rank == 1 && !badges.contains("Earth Savior")) {
                badges.add("Earth Savior");
            } else if (rank == 2 && !badges.contains("Climate Guardian")) {
                badges.add("Climate Guardian");
            } else if (rank == 3 && !badges.contains("Eco Warrior")) {
                badges.add("Eco Warrior");
            }

            // Anonymise username
            boolean isCurrentUser = (currentUser != null && currentUser.getId().equals(userId));
            String displayUsername = isCurrentUser ? username : anonymiseUsername(username);

            // Determine strongest category and habit
            List<Object[]> breakdown = activityLogRepository.getCategoryBreakdownByUserId(userId);
            String strongestCategory = "General";
            String habitTip = "💡 Habit: Eco-conscious lifestyle";

            if (breakdown != null && !breakdown.isEmpty()) {
                // Find category with minimum emissions
                Object[] bestCat = breakdown.get(0);
                for (Object[] b : breakdown) {
                    if ((Double) b[1] < (Double) bestCat[1]) {
                        bestCat = b;
                    }
                }
                
                if (bestCat[0] != null) {
                    String catName = bestCat[0].toString();
                    strongestCategory = formatCategoryName(catName);
                    habitTip = generateHabitTip(catName);
                }
            }

            leaderboard.add(LeaderboardUserDto.builder()
                    .userId(userId)
                    .username(displayUsername)
                    .organizationName(u.getOrganization() != null ? u.getOrganization().getName() : "Independent")
                    .totalCo2e(totalCo2e != null ? Math.round(totalCo2e * 100.0) / 100.0 : 0.0)
                    .rank(rank++)
                    .badges(badges)
                    .strongestCategory(strongestCategory)
                    .habitTip(habitTip)
                    .isCurrentUser(isCurrentUser)
                    .build());
        }

        return leaderboard;
    }

    private String anonymiseUsername(String username) {
        if (username == null || username.length() <= 2) return "***";
        return username.charAt(0) + "***" + username.charAt(username.length() - 1);
    }

    private String formatCategoryName(String category) {
        if (category == null) return "General";
        switch (category) {
            case "TRANSPORT": return "Transport";
            case "ELECTRICITY": return "Electricity";
            case "FOOD": return "Food";
            case "SHOPPING": return "Shopping";
            default: return "General";
        }
    }

    private String generateHabitTip(String category) {
        if (category == null) return "💡 Habit: Eco-conscious lifestyle";
        switch (category) {
            case "TRANSPORT": return "💡 Habit: Relies on low-emission transit";
            case "ELECTRICITY": return "💡 Habit: Conserves household energy";
            case "FOOD": return "💡 Habit: Follows a plant-based diet";
            case "SHOPPING": return "💡 Habit: Practices sustainable shopping";
            default: return "💡 Habit: Consistent eco-friendly choices";
        }
    }
}
