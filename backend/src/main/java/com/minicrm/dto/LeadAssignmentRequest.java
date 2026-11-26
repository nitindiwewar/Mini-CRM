package com.minicrm.dto;

/**
 * Request payload for assigning or unassigning a lead to a CRM user.
 */
public record LeadAssignmentRequest(
        String assignedToUserId
) {
}
