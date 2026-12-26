package com.prepmatrix.controller;

import com.prepmatrix.dto.InterviewRequest;
import com.prepmatrix.model.Interview;
import com.prepmatrix.service.*;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/interviews")
public class InterviewController {
  private final InterviewService service;
  private final AuthService auth;

  public InterviewController(InterviewService service, AuthService auth) {
    this.service = service;
    this.auth = auth;
  }

  @GetMapping
  public List<Interview> list(
      @RequestHeader(value = "Authorization", required = false) String token) {
    return service.list(auth.require(token));
  }

  @PostMapping
  public Interview create(
      @Valid @RequestBody InterviewRequest request,
      @RequestHeader(value = "Authorization", required = false) String token) {
    return service.create(request, auth.require(token));
  }

  @PatchMapping("/{id}/cancel")
  public Interview cancel(
      @PathVariable String id,
      @RequestHeader(value = "Authorization", required = false) String token) {
    return service.cancel(id, auth.require(token));
  }
}
