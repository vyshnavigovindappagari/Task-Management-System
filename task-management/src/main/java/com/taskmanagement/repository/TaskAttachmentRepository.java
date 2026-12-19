
package com.taskmanagement.repository;

import com.taskmanagement.entity.TaskAttachment;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface TaskAttachmentRepository
        extends JpaRepository<TaskAttachment, Long> {

    List<TaskAttachment> findByTaskIdAndTaskOwnerUsernameOrderByUploadedAtDesc(
            Long taskId,
            String username
    );

    Optional<TaskAttachment> findByIdAndTaskOwnerUsername(
            Long id,
            String username
    );
}
