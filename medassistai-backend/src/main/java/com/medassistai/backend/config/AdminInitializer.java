package com.medassistai.backend.config;

import com.medassistai.backend.entity.User;
import com.medassistai.backend.repository.UserRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.time.LocalDateTime;
import java.util.Optional;

/**
 * Makes sure at least one admin exists. If none is found:
 *  - an existing account with app.admin.email is promoted to ADMIN, or
 *  - a new admin is created with app.admin.email / app.admin.password.
 */
@Component
public class AdminInitializer implements CommandLineRunner {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    @Value("${app.admin.email}")
    private String adminEmail;

    @Value("${app.admin.password}")
    private String adminPassword;

    @Value("${app.admin.first-name}")
    private String adminFirstName;

    @Value("${app.admin.last-name}")
    private String adminLastName;

    public AdminInitializer(UserRepository userRepository, PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    public void run(String... args) {

        if (userRepository.existsByRole(User.ROLE_ADMIN)) {
            return;
        }

        Optional<User> existing = userRepository.findByEmailIgnoreCase(adminEmail);

        if (existing.isPresent()) {
            User user = existing.get();
            user.setRole(User.ROLE_ADMIN);
            user.setBlocked(false);
            userRepository.save(user);
            System.out.println("Existing account promoted to ADMIN: " + adminEmail);
            return;
        }

        User admin = new User();
        admin.setFirstName(adminFirstName);
        admin.setLastName(adminLastName);
        admin.setEmail(adminEmail.toLowerCase());
        admin.setPassword(passwordEncoder.encode(adminPassword));
        admin.setRole(User.ROLE_ADMIN);
        admin.setBlocked(false);
        admin.setCreatedAt(LocalDateTime.now());
        userRepository.save(admin);

        System.out.println("Default admin created: " + adminEmail + " (change the password!)");
    }
}