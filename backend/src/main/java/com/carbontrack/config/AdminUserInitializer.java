package com.carbontrack.config;

import com.carbontrack.entity.Role;
import com.carbontrack.entity.User;
import com.carbontrack.repository.UserRepository;
import com.carbontrack.repository.OrganizationRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
public class AdminUserInitializer implements CommandLineRunner {

    private final UserRepository userRepository;
    private final OrganizationRepository organizationRepository;
    private final PasswordEncoder passwordEncoder;

    @Override
    public void run(String... args) {
        // Platform admin auto-creation is disabled per user request
    }
}
