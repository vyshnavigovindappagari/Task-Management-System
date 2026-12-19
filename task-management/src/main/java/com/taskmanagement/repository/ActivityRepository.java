
package com.taskmanagement.repository;

import com.taskmanagement.entity.TaskActivity;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface ActivityRepository
        extends JpaRepository<TaskActivity, Long> {

    List<TaskActivity> findTop100ByOwnerIdOrderByCreatedAtDesc(
            Long ownerId
    );
}
