package com.prepmatrix.model;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(name = "interviews")
public class Interview {
  @Id
  @GeneratedValue(strategy = GenerationType.UUID)
  public String id;

  @Column(nullable = false, length = 100)
  public String topic;

  @Column(nullable = false, length = 40)
  public String format;

  @Column(nullable = false)
  public int duration;

  @Column(nullable = false)
  public Instant startsAt;

  @Column(nullable = false, unique = true, length = 80)
  public String room;

  @Column(nullable = false, length = 20)
  public String status = "SCHEDULED";

  @Column(nullable = false)
  @JsonIgnore
  public Long ownerId;
}
