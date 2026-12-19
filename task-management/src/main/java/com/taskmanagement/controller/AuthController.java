
package com.taskmanagement.controller;

import com.taskmanagement.dto.*;
import com.taskmanagement.entity.AppUser;
import com.taskmanagement.repository.UserRepository;
import com.taskmanagement.security.JwtService;
import com.taskmanagement.service.CustomUserDetailsService;
import com.taskmanagement.service.EmailService;

import jakarta.validation.Valid;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.SecureRandom;
import java.time.LocalDateTime;
import java.util.Base64;
import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final AuthenticationManager authenticationManager;
    private final JwtService jwtService;
    private final CustomUserDetailsService userDetailsService;
    private final EmailService emailService;

    private final SecureRandom secureRandom = new SecureRandom();

    @Value("${app.frontend-url:http://localhost:5173}")
    private String frontendUrl;

    public AuthController(
            UserRepository userRepository,
            PasswordEncoder passwordEncoder,
            AuthenticationManager authenticationManager,
            JwtService jwtService,
            CustomUserDetailsService userDetailsService,
            EmailService emailService
    ) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.authenticationManager = authenticationManager;
        this.jwtService = jwtService;
        this.userDetailsService = userDetailsService;
        this.emailService = emailService;
    }

    private String generateSecureToken() {
        byte[] bytes = new byte[32];
        secureRandom.nextBytes(bytes);

        return Base64.getUrlEncoder()
                .withoutPadding()
                .encodeToString(bytes);
    }

    private String hashToken(String token) {
        try {
            MessageDigest digest =
                    MessageDigest.getInstance("SHA-256");

            byte[] hash = digest.digest(
                    token.getBytes(StandardCharsets.UTF_8)
            );

            return java.util.HexFormat.of().formatHex(hash);

        } catch (Exception ex) {
            throw new IllegalStateException("Unable to process token");
        }
    }

    private boolean isStrongPassword(String password) {
        return password != null
                && password.length() >= 12
                && password.length() <= 64
                && password.matches("(?s).*[a-z].*")
                && password.matches("(?s).*[A-Z].*")
                && password.matches("(?s).*\\d.*")
                && password.matches("(?s).*[^A-Za-z\\d].*");
    }

    // REGISTER
    @PostMapping("/register")
    @Transactional
    public ResponseEntity<?> register(
            @Valid @RequestBody RegisterRequest request
    ) {

        String username = request.getUsername().trim();
        String email = request.getEmail().trim().toLowerCase();

        if (userRepository.existsByUsername(username)) {
            return ResponseEntity.badRequest()
                    .body(Map.of("error", "Username already exists"));
        }

        if (userRepository.existsByEmail(email)) {
            return ResponseEntity.badRequest()
                    .body(Map.of("error", "Email already registered"));
        }

        if (!isStrongPassword(request.getPassword())) {
            return ResponseEntity.badRequest()
                    .body(Map.of("error",
                            "Use at least 12 characters with uppercase, lowercase, number and special character"));
        }

        String rawToken = generateSecureToken();

        AppUser user = new AppUser();
        user.setUsername(username);
        user.setEmail(email);
        user.setPassword(passwordEncoder.encode(request.getPassword()));
        user.setRole("USER");
        user.setEmailVerified(false);
        user.setVerificationTokenHash(hashToken(rawToken));
        user.setVerificationTokenExpiry(
                LocalDateTime.now().plusHours(24)
        );

        userRepository.save(user);

        String verificationLink =
                frontendUrl + "/verify-email?token=" + rawToken;

        emailService.sendVerificationEmail(email, verificationLink);

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(Map.of(
                        "message",
                        "Account created. Check your email to verify your account."
                ));
    }

    // VERIFY EMAIL
    @PostMapping("/verify-email")
    @Transactional
    public ResponseEntity<?> verifyEmail(
            @RequestBody TokenRequest request
    ) {

        if (request.getToken() == null || request.getToken().isBlank()) {
            return ResponseEntity.badRequest()
                    .body(Map.of("error", "Verification token is required"));
        }

        Optional<AppUser> optionalUser =
                userRepository.findByVerificationTokenHash(
                        hashToken(request.getToken())
                );

        if (optionalUser.isEmpty()) {
            return ResponseEntity.badRequest()
                    .body(Map.of("error", "Invalid verification link"));
        }

        AppUser user = optionalUser.get();

        if (user.getVerificationTokenExpiry() == null ||
                user.getVerificationTokenExpiry().isBefore(LocalDateTime.now())) {

            return ResponseEntity.badRequest()
                    .body(Map.of("error", "Verification link has expired"));
        }

        user.setEmailVerified(true);
        user.setVerificationTokenHash(null);
        user.setVerificationTokenExpiry(null);

        userRepository.save(user);

        return ResponseEntity.ok(
                Map.of("message", "Email verified successfully. You can login now.")
        );
    }

    // LOGIN
    @PostMapping("/login")
    public ResponseEntity<?> login(
            @RequestBody LoginRequest request
    ) {

        if (request.getUsernameOrEmail() == null ||
                request.getPassword() == null) {

            return ResponseEntity.badRequest()
                    .body(Map.of("error", "Email/username and password are required"));
        }

        String identifier = request.getUsernameOrEmail()
                .trim();

        try {
            authenticationManager.authenticate(
                    new UsernamePasswordAuthenticationToken(
                            identifier,
                            request.getPassword()
                    )
            );

            AppUser appUser = userRepository
                    .findByUsernameOrEmail(identifier, identifier)
                    .orElseThrow();

            // Existing accounts without an email can continue to login.
            if (appUser.getEmail() != null &&
                    !appUser.isEmailVerified()) {

                return ResponseEntity.status(HttpStatus.FORBIDDEN)
                        .body(Map.of(
                                "error",
                                "Please verify your email before logging in"
                        ));
            }

            UserDetails userDetails =
                    userDetailsService.loadUserByUsername(
                            appUser.getUsername()
                    );

            String token = jwtService.generateToken(userDetails);

            return ResponseEntity.ok(
                    new AuthResponse(token, userDetails.getUsername())
            );

        } catch (Exception ex) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(Map.of("error", "Invalid username/email or password"));
        }
    }

    // FORGOT PASSWORD
    @PostMapping("/forgot-password")
    @Transactional
    public ResponseEntity<?> forgotPassword(
            @Valid @RequestBody ForgotPasswordRequest request
    ) {

        String email = request.getEmail().trim().toLowerCase();

        Optional<AppUser> optionalUser =
                userRepository.findByEmail(email);

        // Always return the same message to prevent account enumeration.
        if (optionalUser.isPresent()) {

            AppUser user = optionalUser.get();

            if (user.isEmailVerified()) {

                String rawToken = generateSecureToken();

                user.setResetTokenHash(hashToken(rawToken));
                user.setResetTokenExpiry(
                        LocalDateTime.now().plusMinutes(15)
                );

                userRepository.save(user);

                String resetLink =
                        frontendUrl + "/reset-password?token=" + rawToken;

                emailService.sendPasswordResetEmail(email, resetLink);
            }
        }

        return ResponseEntity.ok(
                Map.of("message",
                        "If an account exists for this email, a password reset link has been sent.")
        );
    }

    // RESET PASSWORD
    @PostMapping("/reset-password")
    @Transactional
    public ResponseEntity<?> resetPassword(
            @Valid @RequestBody ResetPasswordRequest request
    ) {

        if (!isStrongPassword(request.getNewPassword())) {
            return ResponseEntity.badRequest()
                    .body(Map.of("error", "Please choose a stronger password"));
        }

        String tokenHash = hashToken(request.getToken());

        Optional<AppUser> optionalUser =
                userRepository.findByResetTokenHash(tokenHash);

        if (optionalUser.isEmpty()) {
            return ResponseEntity.badRequest()
                    .body(Map.of("error", "Invalid or expired reset link"));
        }

        AppUser user = optionalUser.get();

        if (user.getResetTokenExpiry() == null ||
                user.getResetTokenExpiry().isBefore(LocalDateTime.now())) {

            return ResponseEntity.badRequest()
                    .body(Map.of("error", "Reset link has expired"));
        }

        user.setPassword(passwordEncoder.encode(request.getNewPassword()));
        user.setResetTokenHash(null);
        user.setResetTokenExpiry(null);

        userRepository.save(user);

        return ResponseEntity.ok(
                Map.of("message",
                        "Password reset successfully. Please login with your new password.")
        );
    }
}
