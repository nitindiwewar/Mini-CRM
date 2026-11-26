package com.minicrm.dto;

import com.minicrm.model.User;

/**
 * Authentication response containing a signed JWT and user profile summary.
 */
public record AuthResponse(
        String token,
        UserSummary user
) {
    public record UserSummary(
            String id,
            String fullName,
            String email,
            String role
    ) {
        public static UserSummary from(User user) {
            return new UserSummary(
                    user.getId(),
                    user.getFullName(),
                    user.getEmail(),
                    user.getRole()
            );
        }
    }
}
