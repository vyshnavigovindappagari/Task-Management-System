
import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Plus,
  CalendarDays,
  Pencil,
  GripVertical,
  RefreshCw,
} from "lucide-react";
import toast from "react-hot-toast";

import taskService from "../services/taskService";

const columns = [
  {
    id: "PENDING",
    title: "Pending",
    subtitle: "Tasks waiting to start",
    color: "pending",
  },
  {
    id: "IN_PROGRESS",
    title: "In Progress",
    subtitle: "Tasks currently active",
    color: "progress",
  },
  {
    id: "COMPLETED",
    title: "Completed",
    subtitle: "Finished tasks",
    color: "completed",
  },
];

const Kanban = () => {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [draggedTask, setDraggedTask] = useState(null);
  const [savingId, setSavingId] = useState(null);

  const loadTasks = useCallback(async () => {
    try {
      const data = await taskService.getAllTasks();
      setTasks(data);
    } catch (error) {
      console.error("Kanban loading error:", error);
      toast.error("Unable to load tasks");
    } finally {
      setLoading(false);
    }
  }, []);

  
useEffect(() => {
  let ignore = false;

  taskService
    .getAllTasks()
    .then((data) => {
      if (!ignore) {
        setTasks(data);
      }
    })
    .catch((error) => {
      if (!ignore) {
        console.error("Kanban loading error:", error);
        toast.error("Unable to load tasks");
      }
    })
    .finally(() => {
      if (!ignore) {
        setLoading(false);
      }
    });

  return () => {
    ignore = true;
  };
}, []);


  const handleRefresh = async () => {
    setLoading(true);
    await loadTasks();
  };

  const handleDragStart = (event, task) => {
    setDraggedTask(task);
    event.dataTransfer.effectAllowed = "move";
    event.dataTransfer.setData("text/plain", String(task.id));
  };

  const handleDragOver = (event) => {
    event.preventDefault();
    event.dataTransfer.dropEffect = "move";
  };

  const handleDrop = async (event, newStatus) => {
    event.preventDefault();

    const taskId = Number(
      event.dataTransfer.getData("text/plain")
    );

    const task = tasks.find((item) => item.id === taskId);

    setDraggedTask(null);

    if (!task || task.status === newStatus) return;

    const previousTasks = tasks;

    setTasks((current) =>
      current.map((item) =>
        item.id === taskId
          ? { ...item, status: newStatus }
          : item
      )
    );

    try {
      setSavingId(taskId);

      await taskService.updateTask(taskId, {
        title: task.title,
        description: task.description || "",
        dueDate: task.dueDate || null,
        priority: task.priority || "MEDIUM",
        status: newStatus,
      });

      toast.success(
        `Task moved to ${newStatus.replaceAll("_", " ")}`
      );
    } catch (error) {
      console.error("Kanban status update error:", error);

      setTasks(previousTasks);

      toast.error(
        error.response?.data?.error ||
        error.response?.data?.message ||
        "Unable to change task status"
      );
    } finally {
      setSavingId(null);
    }
  };

  const formatDate = (date) => {
    if (!date) return "No due date";

    return new Date(`${date}T00:00:00`).toLocaleDateString(
      "en-IN",
      {
        day: "2-digit",
        month: "short",
        year: "numeric",
      }
    );
  };

  return (
    <div className="page-content">
      <div className="page-heading">
        <div>
          <h1>Task Pipeline</h1>
          <p>Drag and drop tasks to update their progress.</p>
        </div>

        <div className="kanban-heading-actions">
          <button
            className="secondary-button"
            onClick={handleRefresh}
            disabled={loading}
          >
            <RefreshCw size={16} />
            Refresh
          </button>

          <Link
            to="/add-task"
            className="primary-button link-button"
          >
            <Plus size={17} />
            Add Task
          </Link>
        </div>
      </div>

      {loading ? (
        <div className="loading-state">
          Loading Kanban board...
        </div>
      ) : (
        <div className="kanban-board">
          {columns.map((column) => {
            const columnTasks = tasks.filter(
              (task) => task.status === column.id
            );

            return (
              <section
                className={`kanban-column ${column.color}`}
                key={column.id}
                onDragOver={handleDragOver}
                onDrop={(event) =>
                  handleDrop(event, column.id)
                }
              >
                <div className="kanban-column-header">
                  <div>
                    <div className="kanban-column-title">
                      <span className={`kanban-dot ${column.color}`} />
                      <h2>{column.title}</h2>
                      <span className="kanban-count">
                        {columnTasks.length}
                      </span>
                    </div>

                    <p>{column.subtitle}</p>
                  </div>
                </div>

                <div className="kanban-task-list">
                  {columnTasks.map((task) => (
                    <article
                      className={`kanban-task-card ${
                        draggedTask?.id === task.id
                          ? "dragging"
                          : ""
                      }`}
                      key={task.id}
                      draggable={savingId !== task.id}
                      onDragStart={(event) =>
                        handleDragStart(event, task)
                      }
                      onDragEnd={() => setDraggedTask(null)}
                    >
                      <div className="kanban-task-top">
                        <span
                          className={`priority-badge ${
                            (task.priority || "MEDIUM").toLowerCase()
                          }`}
                        >
                          {task.priority || "MEDIUM"}
                        </span>

                        <GripVertical
                          size={18}
                          className="drag-handle"
                        />
                      </div>

                      <h3>{task.title}</h3>

                      <p className="kanban-task-description">
                        {task.description || "No description"}
                      </p>

                      <div className="kanban-task-footer">
                        <span>
                          <CalendarDays size={14} />
                          {formatDate(task.dueDate)}
                        </span>

                        <Link
                          to={`/edit-task/${task.id}`}
                          title="Edit task"
                        >
                          <Pencil size={16} />
                        </Link>
                      </div>

                      {savingId === task.id && (
                        <span className="kanban-saving">
                          Saving...
                        </span>
                      )}
                    </article>
                  ))}

                  {columnTasks.length === 0 && (
                    <div className="kanban-empty">
                      Drop tasks here
                    </div>
                  )}
                </div>
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default Kanban;
