
package com.taskmanagement.controller;

import com.taskmanagement.entity.TaskActivity;
import com.taskmanagement.entity.AppUser;
import com.taskmanagement.repository.UserRepository;
import com.taskmanagement.service.ActivityService;

import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/activities")
public class ActivityController {

    private final ActivityService activityService;
    private final UserRepository userRepository;

    public ActivityController(
            ActivityService activityService,
            UserRepository userRepository
    ) {
        this.activityService = activityService;
        this.userRepository = userRepository;
    }

    @GetMapping
    public ResponseEntity<List<TaskActivity>> getActivities(
            @AuthenticationPrincipal UserDetails user
    ) {
        AppUser appUser = userRepository
                .findByUsername(user.getUsername())
                .orElseThrow(() ->
                        new IllegalArgumentException("User not found"));

        return ResponseEntity.ok(
                activityService.getActivities(appUser.getId())
        );
    }
}
