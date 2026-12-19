
package com.taskmanagement.service;

import com.taskmanagement.entity.AppUser;
import com.taskmanagement.entity.Task;
import com.taskmanagement.exception.TaskNotFoundException;
import com.taskmanagement.repository.TaskRepository;
import com.taskmanagement.repository.UserRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Comparator;
import java.util.List;
import java.util.Locale;

@Service
public class TaskService {

    private final TaskRepository taskRepository;
    private final UserRepository userRepository;
    private final ActivityService activityService;

    public TaskService(
            TaskRepository taskRepository,
            UserRepository userRepository,
            ActivityService activityService
    ) {
        this.taskRepository = taskRepository;
        this.userRepository = userRepository;
        this.activityService = activityService;
    }

    private AppUser getUser(String username) {
        return userRepository.findByUsername(username)
                .orElseThrow(() ->
                        new IllegalArgumentException("User account not found"));
    }

    private String normalizeStatus(String value) {
        String v = (value == null || value.isBlank())
                ? "PENDING"
                : value.trim().toUpperCase(Locale.ROOT);

        if (!List.of("PENDING", "IN_PROGRESS", "COMPLETED").contains(v)) {
            throw new IllegalArgumentException("Invalid task status");
        }

        return v;
    }

    private String normalizePriority(String value) {
        String v = (value == null || value.isBlank())
                ? "MEDIUM"
                : value.trim().toUpperCase(Locale.ROOT);

        if (!List.of("LOW", "MEDIUM", "HIGH").contains(v)) {
            throw new IllegalArgumentException("Invalid task priority");
        }

        return v;
    }

    @Transactional
    public Task addTask(Task task, String username) {

        AppUser owner = getUser(username);

        task.setId(null);
        task.setStatus(normalizeStatus(task.getStatus()));
        task.setPriority(normalizePriority(task.getPriority()));
        task.setOwner(owner);

        Task savedTask = taskRepository.save(task);

        activityService.record(
                owner,
                savedTask,
                "CREATED",
                "Task was created"
        );

        return savedTask;
    }

    @Transactional(readOnly = true)
    public List<Task> getAllTasks(
            String search,
            String status,
            String priority,
            String sort,
            String username
    ) {
        Long ownerId = getUser(username).getId();

        String q = search == null
                ? ""
                : search.trim().toLowerCase(Locale.ROOT);

        String s = status == null
                ? ""
                : status.trim().toUpperCase(Locale.ROOT);

        String p = priority == null
                ? ""
                : priority.trim().toUpperCase(Locale.ROOT);

        if (!s.isEmpty() &&
                !List.of("PENDING", "IN_PROGRESS", "COMPLETED").contains(s)) {
            throw new IllegalArgumentException("Invalid status filter");
        }

        if (!p.isEmpty() &&
                !List.of("LOW", "MEDIUM", "HIGH").contains(p)) {
            throw new IllegalArgumentException("Invalid priority filter");
        }

        Comparator<Task> comparator;

        switch (sort == null ? "newest" : sort) {
            case "oldest":
                comparator = Comparator.comparing(Task::getId);
                break;

            case "dueDate":
                comparator = Comparator.comparing(
                        Task::getDueDate,
                        Comparator.nullsLast(Comparator.naturalOrder())
                );
                break;

            case "priority":
                comparator = Comparator.comparingInt(
                        t -> priorityRank(t.getPriority())
                );
                break;

            case "title":
                comparator = Comparator.comparing(
                        t -> t.getTitle().toLowerCase(Locale.ROOT)
                );
                break;

            default:
                comparator = Comparator.comparing(Task::getId).reversed();
        }

        return taskRepository.findByOwnerId(ownerId).stream()
                .filter(t -> q.isEmpty()
                        || t.getTitle().toLowerCase(Locale.ROOT).contains(q)
                        || (t.getDescription() != null
                        && t.getDescription().toLowerCase(Locale.ROOT).contains(q)))
                .filter(t -> s.isEmpty() || s.equals(t.getStatus()))
                .filter(t -> p.isEmpty() || p.equals(t.getPriority()))
                .sorted(comparator)
                .toList();
    }

    private int priorityRank(String priority) {
        if ("HIGH".equalsIgnoreCase(priority)) return 0;
        if ("MEDIUM".equalsIgnoreCase(priority)) return 1;
        return 2;
    }

    @Transactional(readOnly = true)
    public Task getTaskById(Long id, String username) {
        return taskRepository.findByIdAndOwnerId(
                        id,
                        getUser(username).getId()
                )
                .orElseThrow(() ->
                        new TaskNotFoundException("Task not found"));
    }

    @Transactional
    public Task updateTask(Long id, Task input, String username) {

        Task existing = getTaskById(id, username);

        AppUser owner = existing.getOwner();

        existing.setTitle(input.getTitle());
        existing.setDescription(input.getDescription());
        existing.setDueDate(input.getDueDate());
        existing.setStatus(normalizeStatus(input.getStatus()));
        existing.setPriority(normalizePriority(input.getPriority()));

        Task updatedTask = taskRepository.save(existing);

        activityService.record(
                owner,
                updatedTask,
                "UPDATED",
                "Task details were updated"
        );

        return updatedTask;
    }

    @Transactional
    public Task markCompleted(Long id, String username) {

        Task task = getTaskById(id, username);

        if (!"COMPLETED".equals(task.getStatus())) {
            task.setStatus("COMPLETED");

            Task updatedTask = taskRepository.save(task);

            activityService.record(
                    task.getOwner(),
                    updatedTask,
                    "COMPLETED",
                    "Task was marked as completed"
            );

            return updatedTask;
        }

        return task;
    }

    @Transactional
    public void deleteTask(Long id, String username) {

        Task task = getTaskById(id, username);

        activityService.record(
                task.getOwner(),
                task,
                "DELETED",
                "Task was deleted"
        );

        taskRepository.delete(task);
    }
    public Task duplicateTask(Long taskId, String username) {

        Task originalTask = getTaskById(taskId, username);

        Task newTask = new Task();

        newTask.setTitle(originalTask.getTitle() + " (Copy)");
        newTask.setDescription(originalTask.getDescription());
        newTask.setPriority(originalTask.getPriority());
        newTask.setDueDate(originalTask.getDueDate());
        newTask.setStatus(originalTask.getStatus());

        return taskRepository.save(newTask);
    }
}
