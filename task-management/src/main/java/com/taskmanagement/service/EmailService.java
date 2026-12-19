
package com.taskmanagement.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.Duration;
import java.util.HashMap;
import java.util.Map;

@Service
public class EmailService {

    @Value("${taskflow.email.gateway-url}")
    private String gatewayUrl;

    @Value("${taskflow.email.secret}")
    private String emailSecret;

    private final ObjectMapper objectMapper = new ObjectMapper();

    private final HttpClient httpClient = HttpClient.newBuilder()
            .connectTimeout(Duration.ofSeconds(20))
            .followRedirects(HttpClient.Redirect.ALWAYS)
            .build();

    public void sendVerificationEmail(String email, String link) {

        String subject = "Verify your TaskFlow account";

        String body =
                "Welcome to TaskFlow!\n\n" +
                        "Click the link below to verify your email address:\n\n" +
                        link + "\n\n" +
                        "This verification link expires in 24 hours.\n\n" +
                        "If you did not create this account, ignore this email.";

        sendEmail(email, subject, body);
    }

    public void sendPasswordResetEmail(String email, String link) {

        String subject = "Reset your TaskFlow password";

        String body =
                "We received a password reset request for your TaskFlow account.\n\n" +
                        "Use this link to reset your password:\n\n" +
                        link + "\n\n" +
                        "This link expires in 15 minutes.\n\n" +
                        "If you did not request this, ignore this email.";

        sendEmail(email, subject, body);
    }

    private void sendEmail(String email, String subject, String body) {

        try {
            Map<String, String> payload = new HashMap<>();
            payload.put("secret", emailSecret);
            payload.put("to", email);
            payload.put("subject", subject);
            payload.put("body", body);

            String json = objectMapper.writeValueAsString(payload);

            HttpRequest request = HttpRequest.newBuilder()
                    .uri(URI.create(gatewayUrl))
                    .timeout(Duration.ofSeconds(45))
                    .header("Content-Type", "application/json")
                    .POST(HttpRequest.BodyPublishers.ofString(json))
                    .build();

            HttpResponse<String> response = httpClient.send(
                    request,
                    HttpResponse.BodyHandlers.ofString()
            );

            if (response.statusCode() != 200) {
                throw new IllegalStateException(
                        "Email gateway HTTP error: " + response.statusCode()
                );
            }

            JsonNode result = objectMapper.readTree(response.body());

            if (!result.path("ok").asBoolean(false)) {
                throw new IllegalStateException(
                        "Email gateway rejected the request"
                );
            }

            System.out.println("TaskFlow email sent successfully to: " + email);

        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
            throw new IllegalStateException("Email sending was interrupted", e);

        } catch (Exception e) {
            System.err.println("TaskFlow email sending failed: " + e.getMessage());
            throw new IllegalStateException("Unable to send TaskFlow email", e);
        }
    }
}
