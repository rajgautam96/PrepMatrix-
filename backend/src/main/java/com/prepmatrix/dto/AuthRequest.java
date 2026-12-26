package com.prepmatrix.dto;

import jakarta.validation.constraints.*;

public record AuthRequest(
    @Email @NotBlank @Size(max = 254) String email,
    @NotBlank @Size(min = 8, max = 72) String password,
    @Size(max = 80) String name,
    @Size(max = 20) String role) {}
