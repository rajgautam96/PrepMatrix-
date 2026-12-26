package com.prepmatrix;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

import com.fasterxml.jackson.databind.ObjectMapper;
import java.time.Instant;
import java.util.Map;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.web.servlet.MockMvc;

@SpringBootTest
@AutoConfigureMockMvc
class InterviewFlowTest {
  @Autowired MockMvc mvc;
  @Autowired ObjectMapper mapper;

  private String register(String email) throws Exception {
    var response =
        mvc.perform(
                post("/api/auth/register")
                    .contentType("application/json")
                    .content(
                        mapper.writeValueAsString(
                            Map.of(
                                "email",
                                email,
                                "name",
                                "Candidate",
                                "password",
                                "example-password",
                                "role",
                                "CANDIDATE"))))
            .andExpect(status().isOk())
            .andReturn()
            .getResponse();
    return "Bearer " + mapper.readTree(response.getContentAsString()).get("token").asText();
  }

  @Test
  void persistsPrivateSessionsAndFeedback() throws Exception {
    var token = register("candidate@example.org");
    var other = register("other@example.org");
    String body =
        mapper.writeValueAsString(
            Map.of(
                "topic",
                "Java",
                "format",
                "Technical",
                "duration",
                30,
                "startsAt",
                Instant.now().plusSeconds(3600).toString()));
    var response =
        mvc.perform(
                post("/api/interviews")
                    .header("Authorization", token)
                    .contentType("application/json")
                    .content(body))
            .andExpect(status().isOk())
            .andReturn()
            .getResponse();
    String id = mapper.readTree(response.getContentAsString()).get("id").asText();
    mvc.perform(get("/api/interviews").header("Authorization", other))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.length()").value(0));
    mvc.perform(patch("/api/interviews/" + id + "/cancel").header("Authorization", other))
        .andExpect(status().isNotFound());
    mvc.perform(patch("/api/interviews/" + id + "/cancel").header("Authorization", token))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.status").value("CANCELLED"));
    mvc.perform(
            post("/api/ai/review")
                .header("Authorization", token)
                .contentType("application/json")
                .content(
                    "{\"question\":\"Explain a HashMap\",\"answer\":\"Stores key value"
                        + " pairs\",\"topic\":\"Java\"}"))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.source").value("Offline rubric"));
    mvc.perform(get("/api/reports").header("Authorization", token))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.length()").value(1));
    mvc.perform(get("/api/reports").header("Authorization", other))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.length()").value(0));
  }
}
