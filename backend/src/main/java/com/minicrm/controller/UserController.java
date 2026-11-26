package com.minicrm.controller;

import com.minicrm.dto.UserOptionResponse;
import com.minicrm.service.AdminUserService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

/**
 * Endpoints providing lightweight team member lists for lead filtering and assignment.
 */
@RestController
@RequestMapping("/api/users")
public class UserController {

    private final AdminUserService adminUserService;

    public UserController(AdminUserService adminUserService) {
        this.adminUserService = adminUserService;
    }

    @GetMapping("/assignees")
    public ResponseEntity<List<UserOptionResponse>> listActiveAssignees() {
        return ResponseEntity.ok(adminUserService.listActiveAssignees());
    }
}
