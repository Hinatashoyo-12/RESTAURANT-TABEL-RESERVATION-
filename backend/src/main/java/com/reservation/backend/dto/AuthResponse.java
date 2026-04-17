package com.reservation.backend.dto;

import com.reservation.backend.model.Role;

public class AuthResponse {
    private String token;
    private Long userId;
    private String name;
    private Role role;

    public AuthResponse() {}

    public AuthResponse(String token, Long userId, String name, Role role) {
        this.token = token;
        this.userId = userId;
        this.name = name;
        this.role = role;
    }

    public static AuthResponseBuilder builder() {
        return new AuthResponseBuilder();
    }

    public static class AuthResponseBuilder {
        private String token;
        private Long userId;
        private String name;
        private Role role;

        public AuthResponseBuilder token(String token) { this.token = token; return this; }
        public AuthResponseBuilder userId(Long userId) { this.userId = userId; return this; }
        public AuthResponseBuilder name(String name) { this.name = name; return this; }
        public AuthResponseBuilder role(Role role) { this.role = role; return this; }
        public AuthResponse build() { return new AuthResponse(token, userId, name, role); }
    }

    public String getToken() { return token; }
    public void setToken(String token) { this.token = token; }
    public Long getUserId() { return userId; }
    public void setUserId(Long userId) { this.userId = userId; }
    public String getName() { return name; }
    public void setName(String name) { this.name = name; }
    public Role getRole() { return role; }
    public void setRole(Role role) { this.role = role; }
}
