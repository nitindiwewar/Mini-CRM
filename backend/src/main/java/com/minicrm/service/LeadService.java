package com.minicrm.service;

import com.minicrm.dto.BulkLeadDeleteRequest;
import com.minicrm.dto.BulkLeadUpdateRequest;
import com.minicrm.dto.LeadRequest;
import com.minicrm.dto.LeadResponse;
import com.minicrm.dto.LeadStatsResponse;
import com.minicrm.exception.BadRequestException;
import com.minicrm.exception.ResourceNotFoundException;
import com.minicrm.model.Lead;
import com.minicrm.model.LeadSource;
import com.minicrm.model.LeadStatus;
import com.minicrm.model.User;
import com.minicrm.repository.LeadRepository;
import com.minicrm.repository.UserRepository;
import org.springframework.data.domain.Sort;
import org.springframework.data.mongodb.core.MongoTemplate;
import org.springframework.data.mongodb.core.query.Criteria;
import org.springframework.data.mongodb.core.query.Query;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Objects;
import java.util.Set;
import java.util.regex.Pattern;
import java.util.stream.Collectors;

/**
 * Business logic for lead CRUD, search/filtering, assignment, bulk adjustments, and pipeline analytics.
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
    private final UserRepository userRepository;
    private final MongoTemplate mongoTemplate;

    public LeadService(
            LeadRepository leadRepository,
            UserRepository userRepository,
            MongoTemplate mongoTemplate
    ) {
        this.leadRepository = leadRepository;
        this.userRepository = userRepository;
        this.mongoTemplate = mongoTemplate;
    }

    public List<LeadResponse> getLeads(
            String search,
            LeadStatus status,
            LeadSource source,
            String assignedTo,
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

        if (assignedTo != null && !assignedTo.isBlank()) {
            String trimmed = assignedTo.trim();
            if ("unassigned".equalsIgnoreCase(trimmed)) {
                filters.add(Criteria.where("assignedToUserId").is(null));
            } else {
                filters.add(Criteria.where("assignedToUserId").is(trimmed));
            }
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

        List<Lead> leads = mongoTemplate.find(query, Lead.class);
        Map<String, String> userNamesById = resolveAssigneeNames(leads);

        return leads.stream()
                .map(lead -> LeadResponse.from(
                        lead,
                        lead.getAssignedToUserId() != null
                                ? userNamesById.get(lead.getAssignedToUserId())
                                : null
                ))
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
        return toResponseWithAssignee(lead);
    }

    public LeadResponse createLead(LeadRequest request, boolean isAdmin) {
        String requestedAssignee = normalizeBlankToNull(request.assignedToUserId());
        if (!isAdmin && requestedAssignee != null) {
            throw new AccessDeniedException("Only administrators can assign a lead owner.");
        }

        Instant now = Instant.now();
        Lead lead = new Lead();
        applyRequest(lead, request);
        if (isAdmin) {
            lead.setAssignedToUserId(validateAssigneeId(requestedAssignee));
        }
        lead.setCreatedDate(now);
        lead.setUpdatedAt(now);

        return toResponseWithAssignee(leadRepository.save(lead));
    }

    public LeadResponse updateLead(String id, LeadRequest request, boolean isAdmin) {
        Lead lead = findOrThrow(id);
        String requestedAssignee = normalizeBlankToNull(request.assignedToUserId());
        if (!isAdmin && !Objects.equals(requestedAssignee, lead.getAssignedToUserId())) {
            throw new AccessDeniedException("Only administrators can update a lead owner.");
        }

        applyRequest(lead, request);
        if (isAdmin) {
            lead.setAssignedToUserId(validateAssigneeId(requestedAssignee));
        }
        lead.setUpdatedAt(Instant.now());

        return toResponseWithAssignee(leadRepository.save(lead));
    }

    private String normalizeBlankToNull(String value) {
        return (value == null || value.isBlank()) ? null : value.trim();
    }

    public LeadResponse updateLeadStatus(String id, LeadStatus status) {
        Lead lead = findOrThrow(id);
        lead.setLeadStatus(status);
        lead.setUpdatedAt(Instant.now());

        return toResponseWithAssignee(leadRepository.save(lead));
    }

    public LeadResponse assignLead(String id, String assignedToUserId) {
        Lead lead = findOrThrow(id);
        lead.setAssignedToUserId(validateAssigneeId(assignedToUserId));
        lead.setUpdatedAt(Instant.now());

        return toResponseWithAssignee(leadRepository.save(lead));
    }

    public int bulkUpdateLeads(BulkLeadUpdateRequest request) {
        if (!request.applyStatus() && !request.applyAssignee()) {
            throw new BadRequestException("Choose at least one field (status or assignee) to update.");
        }
        if (request.applyStatus() && request.leadStatus() == null) {
            throw new BadRequestException("Lead status is required when updating status in bulk.");
        }

        String validatedAssigneeId = request.applyAssignee()
                ? validateAssigneeId(request.assignedToUserId())
                : null;

        List<Lead> leads = leadRepository.findAllById(request.leadIds());
        if (leads.isEmpty()) {
            throw new ResourceNotFoundException("No matching leads found for bulk update.");
        }

        Instant now = Instant.now();
        for (Lead lead : leads) {
            if (request.applyStatus()) {
                lead.setLeadStatus(request.leadStatus());
            }
            if (request.applyAssignee()) {
                lead.setAssignedToUserId(validatedAssigneeId);
            }
            lead.setUpdatedAt(now);
        }

        leadRepository.saveAll(leads);
        return leads.size();
    }

    public int bulkDeleteLeads(BulkLeadDeleteRequest request) {
        List<Lead> leads = leadRepository.findAllById(request.leadIds());
        if (leads.isEmpty()) {
            throw new ResourceNotFoundException("No matching leads found for deletion.");
        }
        leadRepository.deleteAll(leads);
        return leads.size();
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

    private String validateAssigneeId(String rawUserId) {
        if (rawUserId == null || rawUserId.isBlank()) {
            return null;
        }
        String trimmed = rawUserId.trim();
        User assignee = userRepository.findById(trimmed)
                .orElseThrow(() -> new BadRequestException("Selected assignee user does not exist."));
        if (!assignee.isActive()) {
            throw new BadRequestException("Cannot assign a lead to a deactivated user.");
        }
        return assignee.getId();
    }

    private Map<String, String> resolveAssigneeNames(List<Lead> leads) {
        Set<String> userIds = leads.stream()
                .map(Lead::getAssignedToUserId)
                .filter(id -> id != null && !id.isBlank())
                .collect(Collectors.toSet());

        if (userIds.isEmpty()) {
            return Map.of();
        }

        Map<String, String> names = new HashMap<>();
        for (User user : userRepository.findAllById(userIds)) {
            names.put(user.getId(), user.getFullName());
        }
        return names;
    }

    private LeadResponse toResponseWithAssignee(Lead lead) {
        String assigneeName = null;
        if (lead.getAssignedToUserId() != null && !lead.getAssignedToUserId().isBlank()) {
            assigneeName = userRepository.findById(lead.getAssignedToUserId())
                    .map(User::getFullName)
                    .orElse(null);
        }
        return LeadResponse.from(lead, assigneeName);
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
