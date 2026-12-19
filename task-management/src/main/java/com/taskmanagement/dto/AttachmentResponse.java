
package com.taskmanagement.dto;

import java.time.LocalDateTime;

public record AttachmentResponse(
        Long id,
        String originalFilename,
        String contentType,
        Long fileSize,
        LocalDateTime uploadedAt
) {
}
