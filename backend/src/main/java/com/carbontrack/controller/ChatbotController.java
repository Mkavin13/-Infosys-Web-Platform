package com.carbontrack.controller;

import com.carbontrack.entity.User;
import lombok.Data;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/chatbot")
@RequiredArgsConstructor
public class ChatbotController {

    @Data
    public static class ChatRequest {
        private String query;
        private Double totalCo2e;
        private Double foodAmount;
        private Double transportAmount;
        private Double electricityAmount;
        private Double shoppingAmount;
    }

    @PostMapping("/query")
    public ResponseEntity<Map<String, Object>> queryChatbot(
            @AuthenticationPrincipal User user,
            @RequestBody ChatRequest request) {

        Map<String, Object> response = new HashMap<>();
        String prompt = request.getQuery() != null ? request.getQuery().trim() : "";
        String username = user != null ? user.getUsername() : "User";

        response.put("timestamp", LocalDateTime.now().toString());
        response.put("status", "success");
        response.put("user", username);
        response.put("prompt", prompt);

        return ResponseEntity.ok(response);
    }
}
