package com.minicrm.dto;

import com.minicrm.model.LeadStatus;
import jakarta.validation.constraints.NotEmpty;

import java.util.List;

/**
 * Request payload for an administrator to bulk-adjust status and/or assignee on multiple leads.
 */
public record BulkLeadUpdateRequest(
        @NotEmpty(message = "Select at least one lead to update")
        List<String> leadIds,
        boolean applyStatus,
        LeadStatus leadStatus,
        boolean applyAssignee,
        String assignedToUserId
) {
}
