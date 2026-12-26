package com.prepmatrix.model;

import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(name = "auth_sessions")
public class AuthSession {
  @Id
  @Column(length = 64)
  public String hash;

  @ManyToOne(optional = false)
  public UserAccount account;

  @Column(nullable = false)
  public Instant expiresAt;
}
