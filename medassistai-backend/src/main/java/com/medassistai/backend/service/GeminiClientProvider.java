package com.medassistai.backend.service;

import com.google.genai.Client;
import com.medassistai.backend.entity.AppSetting;
import com.medassistai.backend.repository.AppSettingRepository;
import org.springframework.ai.chat.client.ChatClient;
import org.springframework.ai.google.genai.GoogleGenAiChatModel;
import org.springframework.ai.google.genai.GoogleGenAiChatOptions;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

import java.util.LinkedHashMap;
import java.util.Map;
import java.util.Optional;

/**
 * Gives the app a ChatClient built with the CURRENT Gemini API key.
 * Priority: 1) key saved from the admin panel (database)
 *           2) GEMINI_API_KEY environment variable (fallback)
 * When the admin changes the key, the next request uses a new client.
 */
@Component
public class GeminiClientProvider {

    public static final String API_KEY_SETTING = "gemini.api.key";
    private static final String NOT_CONFIGURED = "not-configured";

    private final AppSettingRepository settingRepository;
    private final String fallbackKey;
    private final String model;

    private ChatClient chatClient;
    private String activeKey;

    public GeminiClientProvider(
            AppSettingRepository settingRepository,
            @Value("${spring.ai.google.genai.api-key:}") String fallbackKey,
            @Value("${spring.ai.google.genai.chat.options.model:gemini-2.5-flash}") String model) {

        this.settingRepository = settingRepository;
        this.fallbackKey = fallbackKey;
        this.model = model;
    }

    public synchronized ChatClient getChatClient() {

        String key = resolveKey().orElseThrow(() ->
                new IllegalStateException(
                        "The AI service is not configured. Please ask an administrator to set the API key."));

        if (chatClient == null || !key.equals(activeKey)) {

            Client genAiClient = Client.builder().apiKey(key).build();

            GoogleGenAiChatOptions options = GoogleGenAiChatOptions.builder()
                    .model(model)
                    .build();

            GoogleGenAiChatModel chatModel = GoogleGenAiChatModel.builder()
                    .genAiClient(genAiClient)
                    .defaultOptions(options)
                    .build();

            chatClient = ChatClient.create(chatModel);
            activeKey = key;
        }

        return chatClient;
    }

    public void saveApiKey(String apiKey) {
        settingRepository.save(new AppSetting(API_KEY_SETTING, apiKey.trim()));
    }

    // Never returns the real key, only a masked version.
    public Map<String, Object> getKeyStatus() {

        Map<String, Object> status = new LinkedHashMap<>();

        Optional<String> dbKey = databaseKey();

        if (dbKey.isPresent()) {
            status.put("configured", true);
            status.put("source", "database");
            status.put("masked", mask(dbKey.get()));
        } else if (isUsable(fallbackKey)) {
            status.put("configured", true);
            status.put("source", "environment");
            status.put("masked", mask(fallbackKey));
        } else {
            status.put("configured", false);
            status.put("source", "none");
            status.put("masked", "");
        }

        status.put("model", model);
        return status;
    }

    private Optional<String> resolveKey() {
        Optional<String> dbKey = databaseKey();
        if (dbKey.isPresent()) {
            return dbKey;
        }
        return isUsable(fallbackKey) ? Optional.of(fallbackKey.trim()) : Optional.empty();
    }

    private Optional<String> databaseKey() {
        return settingRepository.findById(API_KEY_SETTING)
                .map(AppSetting::getValue)
                .filter(this::isUsable);
    }

    private boolean isUsable(String key) {
        return key != null && !key.isBlank() && !NOT_CONFIGURED.equals(key.trim());
    }

    private String mask(String key) {
        if (key.length() <= 8) {
            return "****";
        }
        return "****" + key.substring(key.length() - 4);
    }
}