package com.prepmatrix.controller;

import com.prepmatrix.dto.AuthRequest;
import com.prepmatrix.service.AuthService;
import jakarta.validation.Valid;
import java.util.Map;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
public class AuthController {
  private final AuthService auth;

  public AuthController(AuthService auth) {
    this.auth = auth;
  }

  @PostMapping("/register")
  public Map<String, Object> register(@Valid @RequestBody AuthRequest request) {
    return auth.register(request);
  }

  @PostMapping("/login")
  public Map<String, Object> login(@Valid @RequestBody AuthRequest request) {
    return auth.login(request);
  }

  @PostMapping("/logout")
  public Map<String, Object> logout(
      @RequestHeader(value = "Authorization", required = false) String token) {
    auth.logout(token);
    return Map.of("success", true);
  }
}
