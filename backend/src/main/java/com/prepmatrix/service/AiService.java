package com.prepmatrix.service;

import com.fasterxml.jackson.databind.*;
import java.net.URI;
import java.net.http.*;
import java.time.Duration;
import java.util.*;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

@Service
public class AiService {
  private final ObjectMapper mapper;
  private final HttpClient client =
      HttpClient.newBuilder().connectTimeout(Duration.ofSeconds(8)).build();

  @Value("${app.ai.key}")
  private String key;

  @Value("${app.ai.model}")
  private String model;

  public AiService(ObjectMapper mapper) {
    this.mapper = mapper;
  }

  public Map<String, String> respond(String instruction, String input, String fallback) {
    if (key.isBlank()) return Map.of("answer", fallback, "source", "Offline rubric");
    try {
      String body =
          mapper.writeValueAsString(
              Map.of(
                  "model",
                  model,
                  "messages",
                  List.of(
                      Map.of("role", "system", "content", instruction),
                      Map.of("role", "user", "content", input)),
                  "max_tokens",
                  450));
      HttpRequest request =
          HttpRequest.newBuilder(URI.create("https://api.openai.com/v1/chat/completions"))
              .timeout(Duration.ofSeconds(40))
              .header("Authorization", "Bearer " + key)
              .header("Content-Type", "application/json")
              .POST(HttpRequest.BodyPublishers.ofString(body))
              .build();
      HttpResponse<String> response = client.send(request, HttpResponse.BodyHandlers.ofString());
      if (response.statusCode() / 100 != 2)
        throw new ResponseStatusException(
            HttpStatus.BAD_GATEWAY, "AI provider unavailable. Try again later.");
      String result =
          mapper
              .readTree(response.body())
              .path("choices")
              .path(0)
              .path("message")
              .path("content")
              .asText("");
      if (result.isBlank())
        throw new ResponseStatusException(HttpStatus.BAD_GATEWAY, "AI did not return a response.");
      return Map.of("answer", result, "source", "AI feedback");
    } catch (ResponseStatusException e) {
      throw e;
    } catch (InterruptedException e) {
      Thread.currentThread().interrupt();
      throw new ResponseStatusException(HttpStatus.SERVICE_UNAVAILABLE, "AI request interrupted.");
    } catch (Exception e) {
      throw new ResponseStatusException(HttpStatus.BAD_GATEWAY, "AI provider unavailable.");
    }
  }
}
