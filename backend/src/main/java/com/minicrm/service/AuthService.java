package com.minicrm.service;

import com.minicrm.dto.AuthResponse;
import com.minicrm.dto.LoginRequest;
import com.minicrm.dto.RegisterRequest;
import com.minicrm.exception.ResourceNotFoundException;
import com.minicrm.model.User;
import com.minicrm.repository.UserRepository;
import com.minicrm.security.JwtService;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.stereotype.Service;

/**
 * Handles user registration, login authentication, and profile retrieval.
 */
@Service
public class AuthService {

    private final UserRepository userRepository;
    private final AdminUserService adminUserService;
    private final AuthenticationManager authenticationManager;
    private final JwtService jwtService;

    public AuthService(
            UserRepository userRepository,
            AdminUserService adminUserService,
            AuthenticationManager authenticationManager,
            JwtService jwtService
    ) {
        this.userRepository = userRepository;
        this.adminUserService = adminUserService;
        this.authenticationManager = authenticationManager;
        this.jwtService = jwtService;
    }

    public AuthResponse login(LoginRequest request) {
        String normalizedEmail = AdminUserService.normalizeEmail(request.email());
        authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(normalizedEmail, request.password())
        );

        User user = userRepository.findByEmailIgnoreCase(normalizedEmail)
                .orElseThrow(() -> new ResourceNotFoundException("User account not found."));

        String token = jwtService.generateToken(user.getId(), user.getEmail(), user.getRole());
        return new AuthResponse(token, AuthResponse.UserSummary.from(user));
    }

    public AuthResponse register(RegisterRequest request) {
        User saved = adminUserService.createUserAccount(
                request.fullName(),
                request.email(),
                request.password(),
                "USER",
                true
        );
        String token = jwtService.generateToken(saved.getId(), saved.getEmail(), saved.getRole());
        return new AuthResponse(token, AuthResponse.UserSummary.from(saved));
    }

    public AuthResponse.UserSummary getCurrentUser(String email) {
        User user = userRepository.findByEmailIgnoreCase(email)
                .orElseThrow(() -> new ResourceNotFoundException("Authenticated user not found."));
        return AuthResponse.UserSummary.from(user);
    }
}
