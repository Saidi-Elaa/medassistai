package com.medassistai.backend.repository;

import com.medassistai.backend.entity.ChatMessage;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

public interface ChatMessageRepository extends JpaRepository<ChatMessage, Long> {

    List<ChatMessage> findByConversationIdOrderByIdAsc(Long conversationId);

    List<ChatMessage> findTop10ByConversationIdOrderByIdDesc(Long conversationId);

    @Transactional
    void deleteByConversationId(Long conversationId);
}