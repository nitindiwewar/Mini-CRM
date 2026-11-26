package com.minicrm.controller;

import com.minicrm.dto.LeadAssignmentRequest;
import com.minicrm.dto.LeadRequest;
import com.minicrm.dto.LeadResponse;
import com.minicrm.dto.LeadStatsResponse;
import com.minicrm.dto.LeadStatusUpdateRequest;
import com.minicrm.model.LeadSource;
import com.minicrm.model.LeadStatus;
import com.minicrm.service.LeadService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

/**
 * REST endpoints for managing CRM leads, admin-only owner assignment, and pipeline metrics.
 */
@RestController
@RequestMapping("/api/leads")
public class LeadController {

    private final LeadService leadService;

    public LeadController(LeadService leadService) {
        this.leadService = leadService;
    }

    @GetMapping
    public ResponseEntity<List<LeadResponse>> listLeads(
            @RequestParam(required = false) String search,
            @RequestParam(required = false) LeadStatus status,
            @RequestParam(required = false) LeadSource source,
            @RequestParam(required = false) String assignedTo,
            @RequestParam(defaultValue = "createdDate") String sortBy,
            @RequestParam(defaultValue = "desc") String sortDir
    ) {
        return ResponseEntity.ok(leadService.getLeads(search, status, source, assignedTo, sortBy, sortDir));
    }

    @GetMapping("/stats")
    public ResponseEntity<LeadStatsResponse> getStats() {
        return ResponseEntity.ok(leadService.getStats());
    }

    @GetMapping("/{id}")
    public ResponseEntity<LeadResponse> getLead(@PathVariable String id) {
        return ResponseEntity.ok(leadService.getLeadById(id));
    }

    @PostMapping
    public ResponseEntity<LeadResponse> createLead(
            @Valid @RequestBody LeadRequest request,
            Authentication authentication
    ) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(leadService.createLead(request, isAdmin(authentication)));
    }

    @PutMapping("/{id}")
    public ResponseEntity<LeadResponse> updateLead(
            @PathVariable String id,
            @Valid @RequestBody LeadRequest request,
            Authentication authentication
    ) {
        return ResponseEntity.ok(leadService.updateLead(id, request, isAdmin(authentication)));
    }

    @PatchMapping("/{id}/status")
    public ResponseEntity<LeadResponse> updateLeadStatus(
            @PathVariable String id,
            @Valid @RequestBody LeadStatusUpdateRequest request
    ) {
        return ResponseEntity.ok(leadService.updateLeadStatus(id, request.leadStatus()));
    }

    @PatchMapping("/{id}/assign")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<LeadResponse> assignLead(
            @PathVariable String id,
            @RequestBody LeadAssignmentRequest request
    ) {
        return ResponseEntity.ok(leadService.assignLead(id, request.assignedToUserId()));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteLead(@PathVariable String id) {
        leadService.deleteLead(id);
        return ResponseEntity.noContent().build();
    }

    private boolean isAdmin(Authentication authentication) {
        return authentication != null && authentication.getAuthorities().stream()
                .anyMatch(authority -> "ROLE_ADMIN".equals(authority.getAuthority()));
    }
}
