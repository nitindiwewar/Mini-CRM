package com.minicrm.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

/**
 * Request payload used by administrators to update a user's profile, role, status, or password.
 */
public record AdminUpdateUserRequest(
        @NotBlank(message = "Full name is required")
        @Size(min = 2, max = 80, message = "Full name must be between 2 and 80 characters")
        String fullName,

        @NotBlank(message = "Email address is required")
        @Email(message = "Please provide a valid email address")
        @Size(max = 150, message = "Email address must not exceed 150 characters")
        String email,

        @NotBlank(message = "Role is required")
        @Pattern(regexp = "^(ADMIN|USER)$", message = "Role must be ADMIN or USER")
        String role,

        @NotNull(message = "Active status is required")
        Boolean active,

        @Size(max = 100, message = "Password must not exceed 100 characters")
        String newPassword
) {
}
