package com.prepmatrix.service;

import com.prepmatrix.dto.AuthRequest;
import com.prepmatrix.model.*;
import com.prepmatrix.repository.*;
import java.nio.charset.StandardCharsets;
import java.security.*;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.*;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
public class AuthService {
  private final UserRepository users;
  private final SessionRepository sessions;
  private final BCryptPasswordEncoder encoder = new BCryptPasswordEncoder();
  private final SecureRandom random = new SecureRandom();
  private final Set<String> roles = Set.of("CANDIDATE", "INTERVIEWER");

  public AuthService(UserRepository users, SessionRepository sessions) {
    this.users = users;
    this.sessions = sessions;
  }

  @Transactional
  public Map<String, Object> register(AuthRequest request) {
    String email = request.email().trim().toLowerCase(Locale.ROOT);
    if (request.name() == null
        || request.name().isBlank()
        || request.role() == null
        || !roles.contains(request.role()))
      throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Name and valid role required.");
    if (request.password().getBytes(StandardCharsets.UTF_8).length > 72)
      throw new ResponseStatusException(
          HttpStatus.BAD_REQUEST, "Password must be at most 72 UTF-8 bytes.");
    if (users.findByEmail(email).isPresent())
      throw new ResponseStatusException(HttpStatus.CONFLICT, "An account already exists.");
    UserAccount account = new UserAccount();
    account.email = email;
    account.name = request.name().trim();
    account.passwordHash = encoder.encode(request.password());
    account.role = request.role();
    return issue(users.save(account));
  }

  @Transactional
  public Map<String, Object> login(AuthRequest request) {
    UserAccount account =
        users
            .findByEmail(request.email().trim().toLowerCase(Locale.ROOT))
            .orElseThrow(
                () -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Invalid credentials."));
    if (!encoder.matches(request.password(), account.passwordHash))
      throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Invalid credentials.");
    return issue(account);
  }

  private Map<String, Object> issue(UserAccount account) {
    byte[] bytes = new byte[32];
    random.nextBytes(bytes);
    String token = Base64.getUrlEncoder().withoutPadding().encodeToString(bytes);
    AuthSession s = new AuthSession();
    s.hash = hash(token);
    s.account = account;
    s.expiresAt = Instant.now().plus(7, ChronoUnit.DAYS);
    sessions.save(s);
    return Map.of("token", token, "name", account.name, "role", account.role);
  }

  public UserAccount require(String auth) {
    if (auth == null || !auth.startsWith("Bearer "))
      throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Sign in to continue.");
    AuthSession s =
        sessions
            .findById(hash(auth.substring(7)))
            .orElseThrow(
                () ->
                    new ResponseStatusException(
                        HttpStatus.UNAUTHORIZED, "Session expired. Sign in again."));
    if (s.expiresAt.isBefore(Instant.now()))
      throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Session expired. Sign in again.");
    return s.account;
  }

  @Transactional
  public void logout(String auth) {
    if (auth != null && auth.startsWith("Bearer ")) sessions.deleteById(hash(auth.substring(7)));
  }

  private String hash(String token) {
    try {
      return HexFormat.of()
          .formatHex(
              MessageDigest.getInstance("SHA-256").digest(token.getBytes(StandardCharsets.UTF_8)));
    } catch (NoSuchAlgorithmException e) {
      throw new IllegalStateException(e);
    }
  }
}
