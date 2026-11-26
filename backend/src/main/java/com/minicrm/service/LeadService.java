package com.minicrm.service;

import com.minicrm.dto.LeadRequest;
import com.minicrm.dto.LeadResponse;
import com.minicrm.dto.LeadStatsResponse;
import com.minicrm.exception.ResourceNotFoundException;
import com.minicrm.model.Lead;
import com.minicrm.model.LeadSource;
import com.minicrm.model.LeadStatus;
import com.minicrm.repository.LeadRepository;
import org.springframework.data.domain.Sort;
import org.springframework.data.mongodb.core.MongoTemplate;
import org.springframework.data.mongodb.core.query.Criteria;
import org.springframework.data.mongodb.core.query.Query;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;
import java.util.Set;
import java.util.regex.Pattern;

/**
 * Business logic for lead CRUD, search/filtering, and pipeline analytics.
 */
@Service
public class LeadService {

    private static final Set<String> ALLOWED_SORT_FIELDS = Set.of(
            "createdDate",
            "fullName",
            "companyName",
            "followUpDate",
            "leadStatus"
    );

    private final LeadRepository leadRepository;
    private final MongoTemplate mongoTemplate;

    public LeadService(LeadRepository leadRepository, MongoTemplate mongoTemplate) {
        this.leadRepository = leadRepository;
        this.mongoTemplate = mongoTemplate;
    }

    public List<LeadResponse> getLeads(
            String search,
            LeadStatus status,
            LeadSource source,
            String sortBy,
            String sortDir
    ) {
        List<Criteria> filters = new ArrayList<>();

        if (search != null && !search.isBlank()) {
            String escaped = Pattern.quote(search.trim());
            filters.add(new Criteria().orOperator(
                    Criteria.where("fullName").regex(escaped, "i"),
                    Criteria.where("email").regex(escaped, "i"),
                    Criteria.where("companyName").regex(escaped, "i"),
                    Criteria.where("phone").regex(escaped, "i")
            ));
        }

        if (status != null) {
            filters.add(Criteria.where("leadStatus").is(status));
        }

        if (source != null) {
            filters.add(Criteria.where("leadSource").is(source));
        }

        Query query = new Query();
        if (!filters.isEmpty()) {
            query.addCriteria(new Criteria().andOperator(filters.toArray(Criteria[]::new)));
        }

        String safeSortField = (sortBy != null && ALLOWED_SORT_FIELDS.contains(sortBy))
                ? sortBy
                : "createdDate";
        Sort.Direction direction = "asc".equalsIgnoreCase(sortDir)
                ? Sort.Direction.ASC
                : Sort.Direction.DESC;
        query.with(Sort.by(direction, safeSortField));

        return mongoTemplate.find(query, Lead.class)
                .stream()
                .map(LeadResponse::from)
                .toList();
    }

    public LeadStatsResponse getStats() {
        long total = leadRepository.count();
        long newCount = leadRepository.countByLeadStatus(LeadStatus.NEW);
        long contactedCount = leadRepository.countByLeadStatus(LeadStatus.CONTACTED);
        long interestedCount = leadRepository.countByLeadStatus(LeadStatus.INTERESTED);
        long convertedCount = leadRepository.countByLeadStatus(LeadStatus.CONVERTED);
        long lostCount = leadRepository.countByLeadStatus(LeadStatus.LOST);

        return new LeadStatsResponse(
                total,
                newCount,
                contactedCount,
                interestedCount,
                convertedCount,
                lostCount
        );
    }

    public LeadResponse getLeadById(String id) {
        Lead lead = findOrThrow(id);
        return LeadResponse.from(lead);
    }

    public LeadResponse createLead(LeadRequest request) {
        Instant now = Instant.now();
        Lead lead = new Lead();
        applyRequest(lead, request);
        lead.setCreatedDate(now);
        lead.setUpdatedAt(now);

        return LeadResponse.from(leadRepository.save(lead));
    }

    public LeadResponse updateLead(String id, LeadRequest request) {
        Lead lead = findOrThrow(id);
        applyRequest(lead, request);
        lead.setUpdatedAt(Instant.now());

        return LeadResponse.from(leadRepository.save(lead));
    }

    public LeadResponse updateLeadStatus(String id, LeadStatus status) {
        Lead lead = findOrThrow(id);
        lead.setLeadStatus(status);
        lead.setUpdatedAt(Instant.now());

        return LeadResponse.from(leadRepository.save(lead));
    }

    public void deleteLead(String id) {
        if (!leadRepository.existsById(id)) {
            throw new ResourceNotFoundException("Lead not found with id: " + id);
        }
        leadRepository.deleteById(id);
    }

    private Lead findOrThrow(String id) {
        return leadRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Lead not found with id: " + id));
    }

    private void applyRequest(Lead lead, LeadRequest request) {
        lead.setFullName(request.fullName().trim());
        lead.setEmail(request.email().trim().toLowerCase(Locale.ROOT));
        lead.setPhone(request.phone().trim());
        lead.setCompanyName(request.companyName().trim());
        lead.setLeadSource(request.leadSource());
        lead.setLeadStatus(request.leadStatus());
        lead.setFollowUpDate(request.followUpDate());
        lead.setNotes(request.notes() != null ? request.notes().trim() : null);
    }
}
