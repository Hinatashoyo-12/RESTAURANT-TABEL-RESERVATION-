package com.reservation.backend.dto;

import com.reservation.backend.model.Role;
import lombok.Builder;
import lombok.Data;

@Data
@Builder
public class AuthResponse {
    private String token;
    private Long userId;
    private String name;
    private Role role;
}
