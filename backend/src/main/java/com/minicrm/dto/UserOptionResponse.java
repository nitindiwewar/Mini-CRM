package com.minicrm.dto;

import com.minicrm.model.User;

/**
 * Lightweight user option returned for lead assignment dropdowns and filters.
 */
public record UserOptionResponse(
        String id,
        String fullName,
        String email,
        String role
) {
    public static UserOptionResponse from(User user) {
        return new UserOptionResponse(user.getId(), user.getFullName(), user.getEmail(), user.getRole());
    }
}
