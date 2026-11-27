package com.medassistai.backend.controller;

import com.medassistai.backend.entity.ChatConversation;
import com.medassistai.backend.entity.ChatMessage;
import com.medassistai.backend.service.ChatHistoryService;
import com.medassistai.backend.service.MedicalAssistantService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/medical-assistant")
public class MedicalAssistantController {

    public record AskRequest(String question, Long conversationId) {}

    private final MedicalAssistantService medicalAssistantService;
    private final ChatHistoryService chatHistoryService;

    public MedicalAssistantController(
            MedicalAssistantService medicalAssistantService,
            ChatHistoryService chatHistoryService) {

        this.medicalAssistantService = medicalAssistantService;
        this.chatHistoryService = chatHistoryService;
    }

    // ============================================================
    // QUESTION TEXTUELLE (avec historique)
    // ============================================================

    @PostMapping("/ask")
    public ResponseEntity<?> askQuestion(
            @RequestBody AskRequest request,
            Authentication authentication) {

        Long userId = (Long) authentication.getPrincipal();

        String question = request.question();

        if (question == null || question.trim().isEmpty()) {
            return ResponseEntity.badRequest()
                    .body(Map.of("error", "Question cannot be empty."));
        }

        try {

            // Conversation existante (doit appartenir à l'utilisateur) ou nouvelle
            ChatConversation conversation = null;
            List<ChatMessage> history = List.of();

            if (request.conversationId() != null) {
                conversation = chatHistoryService
                        .findOwned(request.conversationId(), userId)
                        .orElse(null);

                if (conversation == null) {
                    return ResponseEntity.status(404)
                            .body(Map.of("error", "Conversation not found."));
                }

                history = chatHistoryService.recentMessages(conversation.getId());
            }

            String response =
                    medicalAssistantService.askGemini(question.trim(), history);

            // On crée la conversation seulement si l'IA a répondu
            if (conversation == null) {
                conversation = chatHistoryService.createConversation(userId, question);
            }

            chatHistoryService.saveExchange(conversation, question.trim(), response);

            return ResponseEntity.ok(Map.of(
                    "response", response,
                    "conversationId", conversation.getId()));

        } catch (IllegalStateException e) {

            // Ex: clé API non configurée
            return ResponseEntity.status(503)
                    .body(Map.of("error", e.getMessage()));

        } catch (Exception e) {

            e.printStackTrace();

            return ResponseEntity
                    .internalServerError()
                    .body(Map.of("error", "Unable to process your question."));
        }
    }

    // ============================================================
    // ANALYSE DU BILAN DE SANG
    // ============================================================

    @PostMapping("/analyze-blood-test")
    public ResponseEntity<?> analyzeBloodTest(
            @RequestParam("image") MultipartFile image) {

        if (image == null || image.isEmpty()) {
            return ResponseEntity.badRequest()
                    .body(Map.of("error", "Please upload a blood test image."));
        }

        String contentType = image.getContentType();

        if (contentType == null || !contentType.startsWith("image/")) {
            return ResponseEntity.badRequest()
                    .body(Map.of("error", "The uploaded file must be an image."));
        }

        try {

            Map<String, Object> analysis =
                    medicalAssistantService.analyzeBloodTest(image.getBytes(), contentType);

            return ResponseEntity.ok(analysis);

        } catch (Exception e) {

            e.printStackTrace();

            return ResponseEntity
                    .internalServerError()
                    .body(Map.of(
                            "error",
                            e.getMessage() != null
                                    ? e.getMessage()
                                    : "Failed to analyze blood test."));
        }
    }
}