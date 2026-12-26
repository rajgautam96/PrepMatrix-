package com.prepmatrix.dto;

import jakarta.validation.constraints.*;
import java.time.Instant;

public record InterviewRequest(
    @NotBlank @Size(max = 100) String topic,
    @NotBlank @Size(max = 40) String format,
    @Min(15) @Max(120) int duration,
    @NotNull @Future Instant startsAt) {}
