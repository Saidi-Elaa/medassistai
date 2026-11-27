package com.medassistai.backend.service;

import com.medassistai.backend.entity.ChatConversation;
import com.medassistai.backend.entity.ChatMessage;
import com.medassistai.backend.repository.ChatConversationRepository;
import com.medassistai.backend.repository.ChatMessageRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.Collections;
import java.util.List;
import java.util.Optional;

@Service
public class ChatHistoryService {

    private final ChatConversationRepository conversationRepository;
    private final ChatMessageRepository messageRepository;

    public ChatHistoryService(
            ChatConversationRepository conversationRepository,
            ChatMessageRepository messageRepository) {

        this.conversationRepository = conversationRepository;
        this.messageRepository = messageRepository;
    }

    public List<ChatConversation> listConversations(Long userId) {
        return conversationRepository.findByUserIdOrderByUpdatedAtDesc(userId);
    }

    // Only returns the conversation if it belongs to this user.
    public Optional<ChatConversation> findOwned(Long conversationId, Long userId) {
        return conversationRepository.findByIdAndUserId(conversationId, userId);
    }

    public ChatConversation createConversation(Long userId, String firstQuestion) {

        String title = firstQuestion.trim().replaceAll("\\s+", " ");
        if (title.length() > 60) {
            title = title.substring(0, 57) + "...";
        }

        LocalDateTime now = LocalDateTime.now();

        ChatConversation conversation = new ChatConversation();
        conversation.setUserId(userId);
        conversation.setTitle(title);
        conversation.setCreatedAt(now);
        conversation.setUpdatedAt(now);

        return conversationRepository.save(conversation);
    }

    // Last messages of a conversation, oldest first (used as AI context).
    public List<ChatMessage> recentMessages(Long conversationId) {
        List<ChatMessage> latest =
                new ArrayList<>(messageRepository.findTop10ByConversationIdOrderByIdDesc(conversationId));
        Collections.reverse(latest);
        return latest;
    }

    public List<ChatMessage> allMessages(Long conversationId) {
        return messageRepository.findByConversationIdOrderByIdAsc(conversationId);
    }

    @Transactional
    public void saveExchange(ChatConversation conversation, String question, String answer) {

        LocalDateTime now = LocalDateTime.now();

        messageRepository.save(newMessage(conversation.getId(), "user", question, now));
        messageRepository.save(newMessage(conversation.getId(), "assistant", answer, now));

        conversation.setUpdatedAt(now);
        conversationRepository.save(conversation);
    }

    @Transactional
    public boolean deleteConversation(Long conversationId, Long userId) {

        Optional<ChatConversation> conversation =
                conversationRepository.findByIdAndUserId(conversationId, userId);

        if (conversation.isEmpty()) {
            return false;
        }

        messageRepository.deleteByConversationId(conversationId);
        conversationRepository.delete(conversation.get());
        return true;
    }

    private ChatMessage newMessage(Long conversationId, String role, String content, LocalDateTime at) {
        ChatMessage message = new ChatMessage();
        message.setConversationId(conversationId);
        message.setRole(role);
        message.setContent(content);
        message.setCreatedAt(at);
        return message;
    }
}