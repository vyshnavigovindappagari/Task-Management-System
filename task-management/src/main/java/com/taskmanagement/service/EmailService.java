package com.taskmanagement.service;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;

@Service
public class EmailService {

    private final JavaMailSender mailSender;

    @Value("${spring.mail.username}")
    private String senderEmail;

    public EmailService(JavaMailSender mailSender) {
        this.mailSender = mailSender;
    }

    public void sendVerificationEmail(String email, String link) {

        SimpleMailMessage message = new SimpleMailMessage();

        message.setFrom(senderEmail);
        message.setTo(email);
        message.setSubject("Verify your TaskFlow account");

        message.setText(
                "Welcome to TaskFlow!\n\n" +
                        "Click the link below to verify your email address:\n\n" +
                        link + "\n\n" +
                        "This verification link expires in 24 hours.\n\n" +
                        "If you did not create this account, ignore this email."
        );

        mailSender.send(message);
    }

    public void sendPasswordResetEmail(String email, String link) {

        SimpleMailMessage message = new SimpleMailMessage();

        message.setFrom(senderEmail);
        message.setTo(email);
        message.setSubject("Reset your TaskFlow password");

        message.setText(
                "We received a password reset request for your TaskFlow account.\n\n" +
                        "Use this link to reset your password:\n\n" +
                        link + "\n\n" +
                        "This link expires in 15 minutes.\n\n" +
                        "If you did not request this, ignore this email."
        );

        mailSender.send(message);
    }
}