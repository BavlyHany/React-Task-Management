import React from 'react';
import { Task, TaskStatus } from '../../types';
import './TaskCard.scss';

interface TaskCardProps {
  task: Task;
  onEdit: (task: Task) => void;
  onDelete: (taskId: string) => void;
  onStatusChange: (taskId: string, status: TaskStatus) => void;
}

export const TaskCard: React.FC<TaskCardProps> = ({
  task,
  onEdit,
  onDelete,
  onStatusChange,
}) => {
  return (
    <article className="task-card">
      <div className="task-card__top">
        <span className={`task-card__priority task-card__priority--${task.priority}`}>
          {task.priority}
        </span>
        <div className="task-card__actions">
          <button
            type="button"
            className="task-card__btn"
            onClick={() => onEdit(task)}
          >
            Edit
          </button>
          <button
            type="button"
            className="task-card__btn task-card__btn--danger"
            onClick={() => onDelete(task.id)}
          >
            Delete
          </button>
        </div>
      </div>

      <h4 className="task-card__title">{task.title}</h4>

      {task.description && (
        <p className="task-card__description">{task.description}</p>
      )}

      <div className="task-card__meta">
        <span>Assignee: {task.assignee_id || 'Unassigned'}</span>
        <span>{task.due_date ? `Due: ${task.due_date}` : 'No due date'}</span>
      </div>

      <select
        className="task-card__status-select"
        aria-label={`Change status for ${task.title}`}
        value={task.status}
        onChange={(e) => onStatusChange(task.id, e.target.value as TaskStatus)}
      >
        <option value="todo">To Do</option>
        <option value="in_progress">In Progress</option>
        <option value="done">Done</option>
      </select>
    </article>
  );
};