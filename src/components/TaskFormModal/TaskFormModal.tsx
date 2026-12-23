import React, { useState, useEffect } from 'react';
import { Task, CreateTaskData, TaskPriority, TaskStatus } from '../../types';
import { Modal } from './../Modal/Modal';
import './TaskFormModal.scss';

interface TaskFormModalProps {
  isOpen: boolean;
  initialTask?: Task | null;
  onClose: () => void;
  onSubmit: (data: CreateTaskData) => Promise<void>;
}

export const TaskFormModal: React.FC<TaskFormModalProps> = ({
  isOpen,
  initialTask,
  onClose,
  onSubmit,
}) => {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [status, setStatus] = useState<TaskStatus>('todo');
  const [priority, setPriority] = useState<TaskPriority>('medium');
  const [assigneeId, setAssigneeId] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setTitle(initialTask?.title || '');
      setDescription(initialTask?.description || '');
      setStatus(initialTask?.status || 'todo');
      setPriority(initialTask?.priority || 'medium');
      setAssigneeId(initialTask?.assignee_id || '');
      setDueDate(initialTask?.due_date || '');
      setError('');
    }
  }, [isOpen, initialTask]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!title.trim()) {
      setError('Task title is required.');
      return;
    }

    setIsSubmitting(true);
    try {
      await onSubmit({
        title: title.trim(),
        description: description.trim(),
        status,
        priority,
        assignee_id: assigneeId.trim() || null,
        due_date: dueDate || null,
      });
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      title={initialTask ? 'Edit Task' : 'New Task'}
      onClose={onClose}
    >
      <form className="task-form" onSubmit={handleSubmit} noValidate>
        {error && (
          <div className="task-form__error" role="alert">
            {error}
          </div>
        )}

        <div className="task-form__field">
          <label htmlFor="task-title">Title</label>
          <input
            id="task-title"
            type="text"
            placeholder="e.g., Implement login validation"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            disabled={isSubmitting}
          />
        </div>

        <div className="task-form__field">
          <label htmlFor="task-description">Description</label>
          <textarea
            id="task-description"
            rows={3}
            placeholder="Add details about this task..."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            disabled={isSubmitting}
          />
        </div>

        <div className="task-form__row">
          <div className="task-form__field">
            <label htmlFor="task-status">Status</label>
            <select
              id="task-status"
              value={status}
              onChange={(e) => setStatus(e.target.value as TaskStatus)}
              disabled={isSubmitting}
            >
              <option value="todo">To Do</option>
              <option value="in_progress">In Progress</option>
              <option value="done">Done</option>
            </select>
          </div>

          <div className="task-form__field">
            <label htmlFor="task-priority">Priority</label>
            <select
              id="task-priority"
              value={priority}
              onChange={(e) => setPriority(e.target.value as TaskPriority)}
              disabled={isSubmitting}
            >
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
            </select>
          </div>
        </div>

        <div className="task-form__row">
          <div className="task-form__field">
            <label htmlFor="task-assignee">Assignee</label>
            <input
              id="task-assignee"
              type="text"
              placeholder="e.g., Ahmed, Sara..."
              value={assigneeId}
              onChange={(e) => setAssigneeId(e.target.value)}
              disabled={isSubmitting}
            />
          </div>

          <div className="task-form__field">
            <label htmlFor="task-due-date">Due Date</label>
            <input
              id="task-due-date"
              type="date"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
              disabled={isSubmitting}
            />
          </div>
        </div>

        <div className="task-form__actions">
          <button
            type="button"
            className="task-form__cancel-btn"
            onClick={onClose}
            disabled={isSubmitting}
          >
            Cancel
          </button>
          <button
            type="submit"
            className="task-form__submit-btn"
            disabled={isSubmitting}
          >
            {isSubmitting
              ? 'Saving...'
              : initialTask
                ? 'Save Changes'
                : 'Create Task'}
          </button>
        </div>
      </form>
    </Modal>
  );
};