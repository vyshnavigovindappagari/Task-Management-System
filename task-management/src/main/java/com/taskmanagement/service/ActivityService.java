
package com.taskmanagement.service;

import com.taskmanagement.entity.AppUser;
import com.taskmanagement.entity.Task;
import com.taskmanagement.entity.TaskActivity;
import com.taskmanagement.repository.ActivityRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class ActivityService {

    private final ActivityRepository activityRepository;

    public ActivityService(ActivityRepository activityRepository) {
        this.activityRepository = activityRepository;
    }

    @Transactional
    public void record(
            AppUser owner,
            Task task,
            String action,
            String details
    ) {
        TaskActivity activity = new TaskActivity();

        activity.setOwner(owner);
        activity.setTaskId(task.getId());
        activity.setTaskTitle(task.getTitle());
        activity.setAction(action);
        activity.setDetails(details);

        activityRepository.save(activity);
    }

    @Transactional(readOnly = true)
    public List<TaskActivity> getActivities(Long ownerId) {
        return activityRepository
                .findTop100ByOwnerIdOrderByCreatedAtDesc(ownerId);
    }
}
