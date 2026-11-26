package com.minicrm.service;

import com.minicrm.dto.AdminCreateUserRequest;
import com.minicrm.dto.AdminUpdateUserRequest;
import com.minicrm.dto.AdminUserResponse;
import com.minicrm.dto.UserOptionResponse;
import com.minicrm.exception.BadRequestException;
import com.minicrm.exception.DuplicateResourceException;
import com.minicrm.exception.ResourceNotFoundException;
import com.minicrm.model.Lead;
import com.minicrm.model.User;
import com.minicrm.repository.LeadRepository;
import com.minicrm.repository.UserRepository;
import org.springframework.data.domain.Sort;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.stream.Collectors;

/**
 * Administrative service for managing CRM user accounts, roles, active status, and lead unassignment.
 */
@Service
public class AdminUserService {

    private final UserRepository userRepository;
    private final LeadRepository leadRepository;
    private final PasswordEncoder passwordEncoder;

    public AdminUserService(
            UserRepository userRepository,
            LeadRepository leadRepository,
            PasswordEncoder passwordEncoder
    ) {
        this.userRepository = userRepository;
        this.leadRepository = leadRepository;
        this.passwordEncoder = passwordEncoder;
    }

    public List<AdminUserResponse> listAllUsers() {
        List<User> users = userRepository.findAll(Sort.by(Sort.Direction.DESC, "createdAt"));
        Map<String, Long> leadCountsByUser = leadRepository.findAll()
                .stream()
                .filter(lead -> lead.getAssignedToUserId() != null && !lead.getAssignedToUserId().isBlank())
                .collect(Collectors.groupingBy(Lead::getAssignedToUserId, Collectors.counting()));

        return users.stream()
                .map(user -> AdminUserResponse.from(
                        user,
                        leadCountsByUser.getOrDefault(user.getId(), 0L)
                ))
                .toList();
    }

    public List<UserOptionResponse> listActiveAssignees() {
        return userRepository.findAll(Sort.by(Sort.Direction.ASC, "fullName"))
                .stream()
                .filter(User::isActive)
                .map(UserOptionResponse::from)
                .toList();
    }

    public AdminUserResponse createUser(AdminCreateUserRequest request) {
        boolean active = request.active() == null || request.active();
        User saved = createUserAccount(
                request.fullName(),
                request.email(),
                request.password(),
                request.role(),
                active
        );
        return AdminUserResponse.from(saved, 0L);
    }

    /**
     * Normalizes an email address, enforces uniqueness, and persists a new user account.
     */
    public User createUserAccount(
            String fullName,
            String email,
            String rawPassword,
            String role,
            boolean active
    ) {
        String normalizedEmail = normalizeEmail(email);
        if (userRepository.existsByEmailIgnoreCase(normalizedEmail)) {
            throw new DuplicateResourceException("An account with this email address already exists.");
        }

        User user = new User();
        user.setFullName(fullName.trim());
        user.setEmail(normalizedEmail);
        user.setPasswordHash(passwordEncoder.encode(rawPassword));
        user.setRole(role);
        user.setActive(active);
        user.setCreatedAt(Instant.now());

        return userRepository.save(user);
    }

    public static String normalizeEmail(String email) {
        return email.trim().toLowerCase(Locale.ROOT);
    }

    public AdminUserResponse updateUser(
            String targetUserId,
            AdminUpdateUserRequest request,
            String currentAdminEmail
    ) {
        User target = userRepository.findById(targetUserId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with id: " + targetUserId));

        boolean isSelf = target.getEmail().equalsIgnoreCase(currentAdminEmail);
        if (isSelf) {
            if (!"ADMIN".equals(request.role())) {
                throw new BadRequestException("You cannot remove your own administrator role.");
            }
            if (!Boolean.TRUE.equals(request.active())) {
                throw new BadRequestException("You cannot deactivate your own account.");
            }
        }

        String normalizedEmail = normalizeEmail(request.email());
        if (!target.getEmail().equalsIgnoreCase(normalizedEmail)
                && userRepository.existsByEmailIgnoreCase(normalizedEmail)) {
            throw new DuplicateResourceException("Another account already uses this email address.");
        }

        if (request.newPassword() != null && !request.newPassword().isBlank()) {
            if (request.newPassword().length() < 8) {
                throw new BadRequestException("New password must be at least 8 characters.");
            }
            target.setPasswordHash(passwordEncoder.encode(request.newPassword()));
        }

        target.setFullName(request.fullName().trim());
        target.setEmail(normalizedEmail);
        target.setRole(request.role());
        target.setActive(request.active());

        User saved = userRepository.save(target);
        long assignedCount = leadRepository.countByAssignedToUserId(saved.getId());
        return AdminUserResponse.from(saved, assignedCount);
    }

    public void deleteUser(String targetUserId, String currentAdminEmail) {
        User target = userRepository.findById(targetUserId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with id: " + targetUserId));

        if (target.getEmail().equalsIgnoreCase(currentAdminEmail)) {
            throw new BadRequestException("You cannot delete your own account.");
        }

        List<Lead> assignedLeads = leadRepository.findByAssignedToUserId(targetUserId);
        if (!assignedLeads.isEmpty()) {
            Instant now = Instant.now();
            for (Lead lead : assignedLeads) {
                lead.setAssignedToUserId(null);
                lead.setUpdatedAt(now);
            }
            leadRepository.saveAll(assignedLeads);
        }

        userRepository.deleteById(targetUserId);
    }
}
