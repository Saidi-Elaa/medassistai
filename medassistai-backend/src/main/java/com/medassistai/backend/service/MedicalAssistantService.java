package com.medassistai.backend.service;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.medassistai.backend.entity.ChatMessage;
import org.springframework.ai.chat.client.ChatClient;
import org.springframework.ai.chat.messages.AssistantMessage;
import org.springframework.ai.chat.messages.Message;
import org.springframework.ai.chat.messages.UserMessage;
import org.springframework.ai.content.Media;
import org.springframework.core.io.ByteArrayResource;
import org.springframework.stereotype.Service;
import org.springframework.util.MimeType;
import org.springframework.util.MimeTypeUtils;

import java.util.ArrayList;
import java.util.Collections;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@Service
public class MedicalAssistantService {

    // The ChatClient is rebuilt automatically when the admin changes the API key
    private final GeminiClientProvider geminiClientProvider;
    private final ObjectMapper objectMapper;

    public MedicalAssistantService(
            GeminiClientProvider geminiClientProvider,
            ObjectMapper objectMapper) {

        this.geminiClientProvider = geminiClientProvider;
        this.objectMapper = objectMapper;
    }

    // ============================================================
    // QUESTION TEXTUELLE
    // ============================================================

    public String askGemini(String question, List<ChatMessage> history) {

        // Previous messages of the conversation (conversational memory)
        List<Message> previousMessages = new ArrayList<>();
        for (ChatMessage previous : history) {
            if ("user".equals(previous.getRole())) {
                previousMessages.add(new UserMessage(previous.getContent()));
            } else {
                previousMessages.add(new AssistantMessage(previous.getContent()));
            }
        }

        String response = geminiClientProvider.getChatClient()
                .prompt()
                .system("""
                        You are MedAssistAI, a medical information assistant.

                        Your role is to provide general medical information
                        in a simple, clear and educational way.

                        Do not diagnose diseases.
                        Do not prescribe medications.
                        Do not prescribe treatments.
                        Do not replace a healthcare professional.

                        If the user's situation may be urgent,
                        recommend seeking appropriate medical care.

                        Keep your answer concise and easy to understand.
                        """)
                .messages(previousMessages)
                .user(question)
                .call()
                .content();

        if (response == null || response.trim().isEmpty()) {
            return "I could not generate a response. Please try again.";
        }

        return response.trim();
    }

    // ============================================================
    // ANALYSE DU BILAN DE SANG
    // ============================================================

    public Map<String, Object> analyzeBloodTest(
            byte[] imageBytes,
            String contentType) {

        if (imageBytes == null || imageBytes.length == 0) {
            throw new IllegalArgumentException("The image is empty.");
        }

        if (contentType == null || contentType.isBlank()) {
            throw new IllegalArgumentException(
                    "The image content type is missing."
            );
        }

        MimeType mimeType =
                MimeTypeUtils.parseMimeType(contentType);

        ByteArrayResource imageResource =
                new ByteArrayResource(imageBytes);

        Media media =
                new Media(
                        mimeType,
                        imageResource
                );

        // ========================================================
        // PROMPT GEMINI
        // ========================================================

        String rawResponse = geminiClientProvider.getChatClient()
                .prompt()
                .system("""
                        You are MedAssistAI, a medical information assistant.

                        You are analyzing an image of a blood test.

                        Carefully read ONLY the laboratory values that
                        are clearly visible in the image.

                        Do not guess missing or unreadable values.

                        For each visible important laboratory result,
                        provide:

                        - the test name
                        - the measured value
                        - the reference range visible on the document
                        - the status
                        - a short educational explanation

                        The status must be exactly one of:

                        NORMAL
                        HIGH
                        LOW
                        UNKNOWN

                        Use NORMAL when the value is within the
                        reference range shown on the document.

                        Use HIGH when the value is above the
                        reference range shown on the document.

                        Use LOW when the value is below the
                        reference range shown on the document.

                        Use UNKNOWN when the value or reference range
                        cannot be determined reliably.

                        Do not diagnose any disease.

                        Do not prescribe medication.

                        Do not prescribe treatment.

                        Do not make definitive medical conclusions.

                        If several abnormal values are present,
                        mention that the user should discuss them
                        with a healthcare professional.

                        Keep explanations short and easy to understand.

                        IMPORTANT:
                        Return ONLY a JSON object.

                        Do not use Markdown.

                        Do not use ```json.

                        Do not put any text before the JSON.

                        Do not put any text after the JSON.

                        Use exactly this structure:

                        {
                          "summary": "Short general summary",
                          "results": [
                            {
                              "name": "Test name",
                              "value": "Measured value",
                              "reference": "Reference range",
                              "status": "NORMAL",
                              "explanation": "Short explanation"
                            }
                          ],
                          "importantPoints": [
                            "Important point"
                          ]
                        }
                        """)
                .user(user -> user
                        .text("""
                                Analyze this blood test image.

                                Read the visible laboratory results
                                carefully.

                                Return the requested JSON structure.
                                """)
                        .media(media))
                .call()
                .content();

        // ========================================================
        // VERIFIER LA REPONSE
        // ========================================================

        if (rawResponse == null || rawResponse.trim().isEmpty()) {
            throw new RuntimeException(
                    "Gemini returned an empty response."
            );
        }

        // ========================================================
        // NETTOYER LE JSON
        // ========================================================

        String cleanedJson = cleanJsonResponse(rawResponse);

        // ========================================================
        // CONVERTIR LE JSON
        // ========================================================

        try {

            Map<String, Object> result =
                    objectMapper.readValue(
                            cleanedJson,
                            new TypeReference<Map<String, Object>>() {}
                    );

            return normalizeAnalysis(result);

        } catch (Exception e) {

            System.out.println(
                    "========== GEMINI RAW RESPONSE =========="
            );

            System.out.println(rawResponse);

            System.out.println(
                    "========================================="
            );

            throw new RuntimeException(
                    "Gemini returned an invalid analysis format.",
                    e
            );
        }
    }

    // ============================================================
    // NETTOYAGE DE LA REPONSE GEMINI
    // ============================================================

    private String cleanJsonResponse(String response) {

        String json = response.trim();

        // Supprimer ```json
        if (json.startsWith("```json")) {
            json = json.substring(7).trim();
        }

        // Supprimer ```
        if (json.startsWith("```")) {
            json = json.substring(3).trim();
        }

        if (json.endsWith("```")) {
            json = json.substring(
                    0,
                    json.length() - 3
            ).trim();
        }

        // Chercher le premier {
        int firstBrace = json.indexOf("{");

        // Chercher le dernier }
        int lastBrace = json.lastIndexOf("}");

        if (firstBrace >= 0 && lastBrace > firstBrace) {

            json = json.substring(
                    firstBrace,
                    lastBrace + 1
            );
        }

        return json.trim();
    }

    // ============================================================
    // NORMALISER LA STRUCTURE
    // ============================================================

    @SuppressWarnings("unchecked")
    private Map<String, Object> normalizeAnalysis(
            Map<String, Object> result) {

        Map<String, Object> normalized =
                new LinkedHashMap<>();

        // --------------------------------------------------------
        // SUMMARY
        // --------------------------------------------------------

        Object summary =
                result.get("summary");

        if (summary == null) {
            summary =
                    "The blood test was analyzed based on the visible results.";
        }

        normalized.put(
                "summary",
                String.valueOf(summary)
        );

        // --------------------------------------------------------
        // RESULTS
        // --------------------------------------------------------

        Object resultsObject =
                result.get("results");

        if (resultsObject instanceof List<?>) {

            List<?> results =
                    (List<?>) resultsObject;

            normalized.put(
                    "results",
                    results
            );

        } else {

            normalized.put(
                    "results",
                    Collections.emptyList()
            );
        }

        // --------------------------------------------------------
        // IMPORTANT POINTS
        // --------------------------------------------------------

        Object importantPointsObject =
                result.get("importantPoints");

        if (importantPointsObject instanceof List<?>) {

            normalized.put(
                    "importantPoints",
                    importantPointsObject
            );

        } else {

            normalized.put(
                    "importantPoints",
                    Collections.emptyList()
            );
        }

        return normalized;
    }
}