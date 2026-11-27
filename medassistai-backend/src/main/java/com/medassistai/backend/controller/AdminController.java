package com.medassistai.backend.controller;

import com.medassistai.backend.dto.UserResponse;
import com.medassistai.backend.entity.User;
import com.medassistai.backend.repository.UserRepository;
import com.medassistai.backend.service.GeminiClientProvider;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.Optional;

// Protected by SecurityConfig: /api/admin/** requires ROLE_ADMIN
@RestController
@RequestMapping("/api/admin")
public class AdminController {

    public record ApiKeyRequest(String apiKey) {}

    private final UserRepository userRepository;
    private final GeminiClientProvider geminiClientProvider;

    public AdminController(
            UserRepository userRepository,
            GeminiClientProvider geminiClientProvider) {

        this.userRepository = userRepository;
        this.geminiClientProvider = geminiClientProvider;
    }

    // ---------------- USERS ----------------

    @GetMapping("/users")
    public List<UserResponse> listUsers() {
        return userRepository.findAllByOrderByIdDesc()
                .stream()
                .map(UserResponse::from)
                .toList();
    }

    @PatchMapping("/users/{id}/block")
    public ResponseEntity<?> blockUser(@PathVariable Long id, Authentication authentication) {
        return setBlocked(id, true, (Long) authentication.getPrincipal());
    }

    @PatchMapping("/users/{id}/unblock")
    public ResponseEntity<?> unblockUser(@PathVariable Long id, Authentication authentication) {
        return setBlocked(id, false, (Long) authentication.getPrincipal());
    }

    private ResponseEntity<?> setBlocked(Long id, boolean blocked, Long currentAdminId) {

        Optional<User> optionalUser = userRepository.findById(id);

        if (optionalUser.isEmpty()) {
            return ResponseEntity.status(404).body(Map.of("error", "User not found."));
        }

        User user = optionalUser.get();

        if (blocked && (user.getId().equals(currentAdminId) || user.isAdmin())) {
            return ResponseEntity.badRequest()
                    .body(Map.of("error", "You cannot block an administrator account."));
        }

        user.setBlocked(blocked);
        userRepository.save(user);

        return ResponseEntity.ok(UserResponse.from(user));
    }

    // ---------------- AI API KEY ----------------

    @GetMapping("/settings/api-key")
    public Map<String, Object> getApiKeyStatus() {
        return geminiClientProvider.getKeyStatus();
    }

    @PutMapping("/settings/api-key")
    public ResponseEntity<?> updateApiKey(@RequestBody ApiKeyRequest request) {

        if (request.apiKey() == null || request.apiKey().isBlank()) {
            return ResponseEntity.badRequest()
                    .body(Map.of("error", "The API key cannot be empty."));
        }

        geminiClientProvider.saveApiKey(request.apiKey());

        return ResponseEntity.ok(geminiClientProvider.getKeyStatus());
    }
}