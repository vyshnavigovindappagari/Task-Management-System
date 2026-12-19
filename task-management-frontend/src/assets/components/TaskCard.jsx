
import { useNavigate } from "react-router-dom";
import {
  CalendarDays,
  Pencil,
  Trash2,
  Paperclip,
  Copy,
  CheckCircle,
} from "lucide-react";

const TaskCard = ({
  task,
  onDelete,
  onComplete,
  onDuplicate,
}) => {
  const navigate = useNavigate();

  const handleEdit = () => {
    navigate(`/edit-task/${task.id}`);
  };

  const handleAttachments = () => {
    navigate(`/edit-task/${task.id}#attachments`);
  };

  const isCompleted = task.status === "COMPLETED";

  return (
    <div className="task-card">

      <div className="task-card-header">
        <h3>{task.title}</h3>

        <span
          className={`status-badge ${(task.status || "PENDING").toLowerCase()}`}
        >
          {(task.status || "PENDING").replaceAll("_", " ")}
        </span>
      </div>

      <div className="task-card-description">
        {task.description || "No description"}
      </div>

      <div className="task-card-footer">

        <span>
          <CalendarDays size={15} />
          {task.dueDate || "No due date"}
        </span>

        <div className="task-actions">

          <button
            type="button"
            onClick={handleAttachments}
            title="Manage attachments"
            aria-label="Manage attachments"
          >
            <Paperclip size={18} />
          </button>

          <button
            type="button"
            onClick={() => onDuplicate(task.id)}
            title="Duplicate task"
            aria-label="Duplicate task"
          >
            <Copy size={18} />
          </button>

          {!isCompleted && (
            <button
              type="button"
              onClick={() => onComplete(task.id)}
              title="Mark as complete"
              aria-label="Mark as complete"
            >
              <CheckCircle size={18} />
            </button>
          )}

          <button
            type="button"
            onClick={handleEdit}
            title="Edit task"
            aria-label="Edit task"
          >
            <Pencil size={18} />
          </button>

          <button
            type="button"
            onClick={() => onDelete(task.id)}
            title="Delete task"
            aria-label="Delete task"
          >
            <Trash2 size={18} />
          </button>

        </div>
      </div>
    </div>
  );
};

export default TaskCard;
