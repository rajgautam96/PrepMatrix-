package com.prepmatrix.model;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(name = "practice_reports")
public class PracticeReport {
  @Id
  @GeneratedValue(strategy = GenerationType.UUID)
  public String id;

  @Column(nullable = false)
  @JsonIgnore
  public Long ownerId;

  @Column(nullable = false, length = 3000)
  public String question;

  @Column(nullable = false, length = 5000)
  public String answer;

  @Column(nullable = false, length = 60)
  public String source;

  @Column(nullable = false)
  public Instant date;

  @Column(nullable = false, length = 50)
  public String topic;
}
