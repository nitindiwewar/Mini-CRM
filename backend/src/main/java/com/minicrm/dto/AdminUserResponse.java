package com.minicrm.dto;

import com.minicrm.model.User;

import java.time.Instant;

/**
 * Detailed user representation returned to administrators in the user management console.
 */
public record AdminUserResponse(
        String id,
        String fullName,
        String email,
        String role,
        boolean active,
        long assignedLeadCount,
        Instant createdAt
) {
    public static AdminUserResponse from(User user, long assignedLeadCount) {
        return new AdminUserResponse(
                user.getId(),
                user.getFullName(),
                user.getEmail(),
                user.getRole(),
                user.isActive(),
                assignedLeadCount,
                user.getCreatedAt()
        );
    }
}
