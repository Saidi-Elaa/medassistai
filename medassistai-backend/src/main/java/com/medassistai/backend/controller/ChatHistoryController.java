package com.medassistai.backend.controller;

import com.medassistai.backend.entity.ChatConversation;
import com.medassistai.backend.entity.ChatMessage;
import com.medassistai.backend.service.ChatHistoryService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.Optional;

@RestController                              // this class answers web requests
@RequestMapping("/api/chat/conversations")   // every address below starts with this
public class ChatHistoryController {

    private final ChatHistoryService chatHistoryService;

    // Spring gives us the service automatically
    public ChatHistoryController(ChatHistoryService chatHistoryService) {
        this.chatHistoryService = chatHistoryService;
    }

    // GET /api/chat/conversations → list of my conversations
    @GetMapping
    public List<ChatConversation> listConversations(Authentication authentication) {
        Long userId = (Long) authentication.getPrincipal();   // id of the logged-in user
        return chatHistoryService.listConversations(userId);
    }

    // GET /api/chat/conversations/5/messages → messages of conversation 5
    @GetMapping("/{id}/messages")
    public ResponseEntity<?> getMessages(@PathVariable Long id, Authentication authentication) {
        Long userId = (Long) authentication.getPrincipal();

        Optional<ChatConversation> conversation = chatHistoryService.findOwned(id, userId);

        if (conversation.isEmpty()) {          // not found, or belongs to someone else
            return ResponseEntity.status(404)
                    .body(Map.of("error", "Conversation not found."));
        }

        List<ChatMessage> messages = chatHistoryService.allMessages(id);
        return ResponseEntity.ok(messages);
    }

    // DELETE /api/chat/conversations/5 → delete conversation 5
    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteConversation(@PathVariable Long id, Authentication authentication) {
        Long userId = (Long) authentication.getPrincipal();

        if (!chatHistoryService.deleteConversation(id, userId)) {
            return ResponseEntity.status(404)
                    .body(Map.of("error", "Conversation not found."));
        }

        return ResponseEntity.ok(Map.of("message", "Conversation deleted."));
    }
}