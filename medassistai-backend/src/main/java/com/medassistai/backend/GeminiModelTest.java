package com.medassistai.backend;

import com.google.genai.Client;
import com.google.genai.types.GenerateContentResponse;

public class GeminiModelTest {

    public static void main(String[] args) {

        String apiKey = System.getenv("GEMINI_API_KEY");

        if (apiKey == null || apiKey.isBlank()) {
            System.out.println("ERREUR : GEMINI_API_KEY n'est pas définie.");
            return;
        }

        try (Client client = Client.builder()
                .apiKey(apiKey)
                .build()) {

            System.out.println("Test de Gemini 3.6 Flash...");
            System.out.println("--------------------------------");

            GenerateContentResponse response =
                    client.models.generateContent(
                            "gemini-3.6-flash",
                            "Explain hypertension in one simple sentence.",
                            null
                    );

            System.out.println("REPONSE GEMINI :");
            System.out.println(response.text());

        } catch (Exception e) {

            System.out.println("ERREUR GEMINI :");
            e.printStackTrace();
        }
    }
}