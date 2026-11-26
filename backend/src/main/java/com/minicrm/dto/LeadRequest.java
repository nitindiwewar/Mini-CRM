package com.minicrm.dto;

import com.minicrm.model.LeadSource;
import com.minicrm.model.LeadStatus;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

import java.time.LocalDate;

/**
 * Validated request payload for creating or updating a lead.
 */
public record LeadRequest(
        @NotBlank(message = "Full name is required")
        @Size(min = 2, max = 100, message = "Full name must be between 2 and 100 characters")
        String fullName,

        @NotBlank(message = "Email address is required")
        @Email(message = "Please provide a valid email address")
        @Size(max = 150, message = "Email address must not exceed 150 characters")
        String email,

        @NotBlank(message = "Phone number is required")
        @Pattern(
                regexp = "^[+]?[0-9\\s().-]{7,20}$",
                message = "Phone number must be 7-20 digits and may include +, spaces, dashes, or parentheses"
        )
        String phone,

        @NotBlank(message = "Company name is required")
        @Size(min = 1, max = 120, message = "Company name must be between 1 and 120 characters")
        String companyName,

        @NotNull(message = "Lead source is required")
        LeadSource leadSource,

        @NotNull(message = "Lead status is required")
        LeadStatus leadStatus,

        LocalDate followUpDate,

        @Size(max = 1000, message = "Notes must not exceed 1000 characters")
        String notes,

        String assignedToUserId
) {
}
