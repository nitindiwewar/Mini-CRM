package com.minicrm.dto;

/**
 * Aggregated pipeline metrics displayed on the CRM dashboard.
 */
public record LeadStatsResponse(
        long totalLeads,
        long newLeads,
        long contactedLeads,
        long interestedLeads,
        long convertedLeads,
        long lostLeads
) {
}
