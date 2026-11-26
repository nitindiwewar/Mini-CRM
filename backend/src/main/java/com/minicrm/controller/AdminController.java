package com.minicrm.controller;

import com.minicrm.dto.AdminCreateUserRequest;
import com.minicrm.dto.AdminUpdateUserRequest;
import com.minicrm.dto.AdminUserResponse;
import com.minicrm.dto.BulkLeadDeleteRequest;
import com.minicrm.dto.BulkLeadUpdateRequest;
import com.minicrm.dto.LeadAssignmentRequest;
import com.minicrm.dto.LeadResponse;
import com.minicrm.service.AdminUserService;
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
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.Map;

/**
 * Administrator-only endpoints for adjusting CRM users and lead assignments/bulk updates.
 */
@RestController
@RequestMapping("/api/admin")
@PreAuthorize("hasRole('ADMIN')")
public class AdminController {

    private final AdminUserService adminUserService;
    private final LeadService leadService;

    public AdminController(AdminUserService adminUserService, LeadService leadService) {
        this.adminUserService = adminUserService;
        this.leadService = leadService;
    }

    @GetMapping("/users")
    public ResponseEntity<List<AdminUserResponse>> listUsers() {
        return ResponseEntity.ok(adminUserService.listAllUsers());
    }

    @PostMapping("/users")
    public ResponseEntity<AdminUserResponse> createUser(@Valid @RequestBody AdminCreateUserRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(adminUserService.createUser(request));
    }

    @PutMapping("/users/{id}")
    public ResponseEntity<AdminUserResponse> updateUser(
            @PathVariable String id,
            @Valid @RequestBody AdminUpdateUserRequest request,
            Authentication authentication
    ) {
        return ResponseEntity.ok(adminUserService.updateUser(id, request, authentication.getName()));
    }

    @DeleteMapping("/users/{id}")
    public ResponseEntity<Void> deleteUser(@PathVariable String id, Authentication authentication) {
        adminUserService.deleteUser(id, authentication.getName());
        return ResponseEntity.noContent().build();
    }

    @PatchMapping("/leads/{id}/assign")
    public ResponseEntity<LeadResponse> assignLead(
            @PathVariable String id,
            @RequestBody LeadAssignmentRequest request
    ) {
        return ResponseEntity.ok(leadService.assignLead(id, request.assignedToUserId()));
    }

    @PatchMapping("/leads/bulk-update")
    public ResponseEntity<Map<String, Integer>> bulkUpdateLeads(
            @Valid @RequestBody BulkLeadUpdateRequest request
    ) {
        int updatedCount = leadService.bulkUpdateLeads(request);
        return ResponseEntity.ok(Map.of("updatedCount", updatedCount));
    }

    @PostMapping("/leads/bulk-delete")
    public ResponseEntity<Map<String, Integer>> bulkDeleteLeads(
            @Valid @RequestBody BulkLeadDeleteRequest request
    ) {
        int deletedCount = leadService.bulkDeleteLeads(request);
        return ResponseEntity.ok(Map.of("deletedCount", deletedCount));
    }
}
