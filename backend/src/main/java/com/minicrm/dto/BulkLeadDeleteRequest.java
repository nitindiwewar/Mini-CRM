package com.minicrm.dto;

import jakarta.validation.constraints.NotEmpty;

import java.util.List;

/**
 * Request payload for an administrator to delete multiple leads at once.
 */
public record BulkLeadDeleteRequest(
        @NotEmpty(message = "Select at least one lead to delete")
        List<String> leadIds
) {
}
