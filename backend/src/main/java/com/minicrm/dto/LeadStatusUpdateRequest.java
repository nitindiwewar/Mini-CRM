package com.minicrm.dto;

import com.minicrm.model.LeadStatus;
import jakarta.validation.constraints.NotNull;

/**
 * Request payload for partial lead status updates.
 */
public record LeadStatusUpdateRequest(
        @NotNull(message = "Lead status is required")
        LeadStatus leadStatus
) {
}
