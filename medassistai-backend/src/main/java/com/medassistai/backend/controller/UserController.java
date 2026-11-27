package com.medassistai.backend.controller;

import com.medassistai.backend.dto.UserResponse;
import com.medassistai.backend.entity.User;
import com.medassistai.backend.security.JwtService;
import com.medassistai.backend.service.UserService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api/users")
public class UserController {

    public record RegisterRequest(
            String firstName, String lastName, String email, String password) {}

    public record LoginRequest(String email, String password) {}

    private final UserService userService;
    private final JwtService jwtService;

    public UserController(UserService userService, JwtService jwtService) {
        this.userService = userService;
        this.jwtService = jwtService;
    }

    // Inscription
    @PostMapping
    public ResponseEntity<?> register(@RequestBody RegisterRequest request) {

        try {
            User created = userService.createUser(
                    request.firstName(),
                    request.lastName(),
                    request.email(),
                    request.password());

            return ResponseEntity.status(201).body(UserResponse.from(created));

        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    // Connexion
    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody LoginRequest request) {

        if (request.email() == null || request.password() == null) {
            return ResponseEntity.badRequest()
                    .body(Map.of("error", "Please enter your email and password."));
        }

        Optional<User> optionalUser = userService.findUserByEmail(request.email());

        if (optionalUser.isEmpty()
                || !userService.checkPassword(request.password(), optionalUser.get().getPassword())) {

            return ResponseEntity.status(401)
                    .body(Map.of("error", "Incorrect email or password."));
        }

        User user = optionalUser.get();

        if (user.isBlocked()) {
            return ResponseEntity.status(403).body(Map.of(
                    "error", "Your account has been blocked. Please contact an administrator.",
                    "code", "ACCOUNT_BLOCKED"));
        }

        return ResponseEntity.ok(Map.of(
                "token", jwtService.generateToken(user),
                "user", UserResponse.from(user)));
    }

    // Utilisateur connecté (utilisé au rafraîchissement de la page)
    @GetMapping("/me")
    public ResponseEntity<?> me(Authentication authentication) {

        Long userId = (Long) authentication.getPrincipal();

        return userService.findById(userId)
                .<ResponseEntity<?>>map(user -> ResponseEntity.ok(UserResponse.from(user)))
                .orElseGet(() -> ResponseEntity.status(401)
                        .body(Map.of("error", "Authentication required.")));
    }
}