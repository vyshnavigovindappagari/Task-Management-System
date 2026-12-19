
package com.taskmanagement.service;

import com.taskmanagement.dto.AttachmentResponse;
import com.taskmanagement.entity.Task;
import com.taskmanagement.entity.TaskAttachment;
import com.taskmanagement.exception.TaskNotFoundException;
import com.taskmanagement.repository.TaskAttachmentRepository;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.Resource;
import org.springframework.core.io.UrlResource;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.*;
import java.util.List;
import java.util.Set;
import java.util.UUID;

@Service
public class TaskAttachmentService {

    private final TaskAttachmentRepository attachmentRepository;
    private final TaskService taskService;
    private final Path storageLocation;

    private static final long MAX_FILE_SIZE = 10 * 1024 * 1024;

    private static final Set<String> ALLOWED_EXTENSIONS = Set.of(
            "pdf", "png", "jpg", "jpeg",
            "doc", "docx", "xls", "xlsx", "txt"
    );

    public TaskAttachmentService(
            TaskAttachmentRepository attachmentRepository,
            TaskService taskService,
            @Value("${app.file.upload-dir:uploads/task-attachments}") String uploadDir
    ) {
        this.attachmentRepository = attachmentRepository;
        this.taskService = taskService;
        this.storageLocation = Paths.get(uploadDir)
                .toAbsolutePath()
                .normalize();

        try {
            Files.createDirectories(this.storageLocation);
        } catch (IOException ex) {
            throw new IllegalStateException(
                    "Could not initialize file storage", ex
            );
        }
    }

    @Transactional
    public AttachmentResponse upload(
            Long taskId,
            MultipartFile file,
            String username
    ) throws IOException {

        Task task = taskService.getTaskById(taskId, username);

        if (file == null || file.isEmpty()) {
            throw new IllegalArgumentException("Please select a file");
        }

        if (file.getSize() > MAX_FILE_SIZE) {
            throw new IllegalArgumentException(
                    "File size must not exceed 10 MB"
            );
        }

        String originalName = Paths.get(
                file.getOriginalFilename() == null
                        ? "attachment"
                        : file.getOriginalFilename()
        ).getFileName().toString();

        if (originalName.isBlank()) {
            throw new IllegalArgumentException("Invalid file name");
        }

        String extension = getExtension(originalName);

        if (!ALLOWED_EXTENSIONS.contains(extension)) {
            throw new IllegalArgumentException(
                    "Allowed files: PDF, PNG, JPG, DOC, DOCX, XLS, XLSX and TXT"
            );
        }

        String contentType = file.getContentType() == null
                ? "application/octet-stream"
                : file.getContentType();

        String storedName = UUID.randomUUID() + "." + extension;

        Path target = storageLocation.resolve(storedName).normalize();

        if (!target.startsWith(storageLocation)) {
            throw new IllegalArgumentException("Invalid file path");
        }

        Files.copy(file.getInputStream(), target,
                StandardCopyOption.REPLACE_EXISTING);

        try {
            TaskAttachment attachment = new TaskAttachment();

            attachment.setTask(task);
            attachment.setOriginalFilename(originalName);
            attachment.setStoredFilename(storedName);
            attachment.setContentType(contentType);
            attachment.setFileSize(file.getSize());

            return toResponse(attachmentRepository.save(attachment));

        } catch (RuntimeException ex) {
            Files.deleteIfExists(target);
            throw ex;
        }
    }

    @Transactional(readOnly = true)
    public List<AttachmentResponse> getAttachments(
            Long taskId,
            String username
    ) {
        taskService.getTaskById(taskId, username);

        return attachmentRepository
                .findByTaskIdAndTaskOwnerUsernameOrderByUploadedAtDesc(
                        taskId, username
                )
                .stream()
                .map(this::toResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public Resource download(
            Long attachmentId,
            String username
    ) throws IOException {

        TaskAttachment attachment = getAttachment(attachmentId, username);

        Path filePath = storageLocation
                .resolve(attachment.getStoredFilename())
                .normalize();

        if (!filePath.startsWith(storageLocation)) {
            throw new IllegalArgumentException("Invalid file path");
        }

        Resource resource = new UrlResource(filePath.toUri());

        if (!resource.exists() || !resource.isReadable()) {
            throw new TaskNotFoundException("Attachment file not found");
        }

        return resource;
    }

    @Transactional
    public void delete(Long attachmentId, String username)
            throws IOException {

        TaskAttachment attachment = getAttachment(attachmentId, username);

        Path filePath = storageLocation
                .resolve(attachment.getStoredFilename())
                .normalize();

        attachmentRepository.delete(attachment);
        Files.deleteIfExists(filePath);
    }

    private TaskAttachment getAttachment(
            Long attachmentId,
            String username
    ) {
        return attachmentRepository
                .findByIdAndTaskOwnerUsername(attachmentId, username)
                .orElseThrow(() ->
                        new TaskNotFoundException("Attachment not found")
                );
    }

    private String getExtension(String filename) {
        int index = filename.lastIndexOf('.');

        if (index < 0 || index == filename.length() - 1) {
            return "";
        }

        return filename.substring(index + 1).toLowerCase();
    }

    private AttachmentResponse toResponse(TaskAttachment attachment) {
        return new AttachmentResponse(
                attachment.getId(),
                attachment.getOriginalFilename(),
                attachment.getContentType(),
                attachment.getFileSize(),
                attachment.getUploadedAt()
        );
    }
}
