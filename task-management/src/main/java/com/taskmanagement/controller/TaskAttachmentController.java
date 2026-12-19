
package com.taskmanagement.controller;

import com.taskmanagement.dto.AttachmentResponse;
import com.taskmanagement.service.TaskAttachmentService;

import org.springframework.core.io.Resource;
import org.springframework.http.*;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.util.List;
import java.util.Map;

@RestController
public class TaskAttachmentController {

    private final TaskAttachmentService attachmentService;

    public TaskAttachmentController(
            TaskAttachmentService attachmentService
    ) {
        this.attachmentService = attachmentService;
    }

    @PostMapping(
            value = "/api/tasks/{taskId}/attachments",
            consumes = MediaType.MULTIPART_FORM_DATA_VALUE
    )
    public ResponseEntity<AttachmentResponse> upload(
            @PathVariable Long taskId,
            @RequestParam("file") MultipartFile file,
            @AuthenticationPrincipal UserDetails user
    ) throws IOException {

        AttachmentResponse response = attachmentService.upload(
                taskId, file, user.getUsername()
        );

        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    @GetMapping("/api/tasks/{taskId}/attachments")
    public ResponseEntity<List<AttachmentResponse>> getAttachments(
            @PathVariable Long taskId,
            @AuthenticationPrincipal UserDetails user
    ) {
        return ResponseEntity.ok(
                attachmentService.getAttachments(
                        taskId, user.getUsername()
                )
        );
    }

    @GetMapping("/api/attachments/{attachmentId}/download")
    public ResponseEntity<Resource> download(
            @PathVariable Long attachmentId,
            @AuthenticationPrincipal UserDetails user
    ) throws IOException {

        Resource resource = attachmentService.download(
                attachmentId, user.getUsername()
        );

        return ResponseEntity.ok()
                .contentType(MediaType.APPLICATION_OCTET_STREAM)
                .header(
                        HttpHeaders.CONTENT_DISPOSITION,
                        ContentDisposition.attachment()
                                .filename(
                                        resource.getFilename(),
                                        StandardCharsets.UTF_8
                                )
                                .build()
                                .toString()
                )
                .body(resource);
    }

    @DeleteMapping("/api/attachments/{attachmentId}")
    public ResponseEntity<Map<String, String>> delete(
            @PathVariable Long attachmentId,
            @AuthenticationPrincipal UserDetails user
    ) throws IOException {

        attachmentService.delete(
                attachmentId, user.getUsername()
        );

        return ResponseEntity.ok(
                Map.of("message", "Attachment deleted successfully")
        );
    }
}
