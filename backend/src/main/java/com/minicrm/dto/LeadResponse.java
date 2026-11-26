package com.minicrm.dto;

import com.minicrm.model.Lead;
import com.minicrm.model.LeadSource;
import com.minicrm.model.LeadStatus;

import java.time.Instant;
import java.time.LocalDate;

/**
 * API response projection for a {@link Lead}, including optional assignee display name.
 */
public record LeadResponse(
        String id,
        String fullName,
        String email,
        String phone,
        String companyName,
        LeadSource leadSource,
        LeadStatus leadStatus,
        LocalDate followUpDate,
        String notes,
        String assignedToUserId,
        String assignedToName,
        Instant createdDate,
        Instant updatedAt
) {
    public static LeadResponse from(Lead lead, String assignedToName) {
        return new LeadResponse(
                lead.getId(),
                lead.getFullName(),
                lead.getEmail(),
                lead.getPhone(),
                lead.getCompanyName(),
                lead.getLeadSource(),
                lead.getLeadStatus(),
                lead.getFollowUpDate(),
                lead.getNotes(),
                lead.getAssignedToUserId(),
                assignedToName,
                lead.getCreatedDate(),
                lead.getUpdatedAt()
        );
    }
}
