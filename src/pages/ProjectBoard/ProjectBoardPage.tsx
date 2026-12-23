import React, { useEffect, useState, useMemo } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  Project,
  Task,
  TaskPriority,
  TaskStatus,
  CreateTaskData,
} from '../../types';
import {
  fetchProject,
  fetchTasks,
  createTask,
  updateTask,
  deleteTask,
} from '../../api/api';
import { TaskCard } from '../../components/TaskCard/TaskCard';
import { TaskFormModal } from '../../components/TaskFormModal/TaskFormModal';
import './ProjectBoardPage.scss';

const COLUMNS: { key: TaskStatus; label: string }[] = [
  { key: 'todo', label: 'To Do' },
  { key: 'in_progress', label: 'In Progress' },
  { key: 'done', label: 'Done' },
];

export const ProjectBoardPage: React.FC = () => {
  const { projectId } = useParams<{ projectId: string }>();

  const [project, setProject] = useState<Project | null>(null);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [allAssignees, setAllAssignees] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  const [search, setSearch] = useState('');
  const [priorityFilter, setPriorityFilter] = useState<TaskPriority | ''>('');
  const [assigneeFilter, setAssigneeFilter] = useState('');

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);

  useEffect(() => {
    if (!projectId) return;

    const loadInitial = async () => {
      setIsLoading(true);
      setError('');
      try {
        const proj = await fetchProject(projectId);
        setProject(proj);
        const initialTasks = proj.tasks || [];
        setTasks(initialTasks);

        const uniqueAssignees = Array.from(
          new Set(
            initialTasks
              .map((t) => t.assignee_id)
              .filter((a): a is string => Boolean(a)),
          ),
        );
        setAllAssignees(uniqueAssignees);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load project.');
      } finally {
        setIsLoading(false);
      }
    };

    loadInitial();
  }, [projectId]);

  useEffect(() => {
    if (!projectId || !project) return;

    const timer = setTimeout(async () => {
      try {
        const filtered = await fetchTasks(projectId, {
          search: search.trim(),
          priority: priorityFilter,
          assignee: assigneeFilter,
        });
        setTasks(filtered);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to filter tasks.');
      }
    }, 250);

    return () => clearTimeout(timer);
  }, [projectId, project, search, priorityFilter, assigneeFilter]);

  const progress = useMemo(() => {
    const total = tasks.length;
    const done = tasks.filter((t) => t.status === 'done').length;
    const percentage = total > 0 ? Math.round((done / total) * 100) : 0;
    return { total, done, percentage };
  }, [tasks]);

  const hasActiveFilters = Boolean(search || priorityFilter || assigneeFilter);

  const handleClearFilters = () => {
    setSearch('');
    setPriorityFilter('');
    setAssigneeFilter('');
  };

  const handleOpenCreate = () => {
    setEditingTask(null);
    setIsModalOpen(true);
  };

  const handleOpenEdit = (task: Task) => {
    setEditingTask(task);
    setIsModalOpen(true);
  };

  const handleFormSubmit = async (data: CreateTaskData) => {
    if (!projectId) return;

    if (editingTask) {
      const updated = await updateTask(editingTask.id, data);
      setTasks((prev) => prev.map((t) => (t.id === updated.id ? updated : t)));
      if (updated.assignee_id && !allAssignees.includes(updated.assignee_id)) {
        setAllAssignees((prev) => [...prev, updated.assignee_id!]);
      }
    } else {
      const created = await createTask(projectId, data);
      setTasks((prev) => [...prev, created]);
      if (created.assignee_id && !allAssignees.includes(created.assignee_id)) {
        setAllAssignees((prev) => [...prev, created.assignee_id!]);
      }
    }
  };

  const handleStatusChange = async (taskId: string, newStatus: TaskStatus) => {
    try {
      const updated = await updateTask(taskId, { status: newStatus });
      setTasks((prev) => prev.map((t) => (t.id === updated.id ? updated : t)));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update status.');
    }
  };

  const handleDeleteTask = async (taskId: string) => {
    const confirmed = window.confirm('Are you sure you want to delete this task?');
    if (!confirmed) return;

    try {
      await deleteTask(taskId);
      setTasks((prev) => prev.filter((t) => t.id !== taskId));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete task.');
    }
  };

  if (isLoading) {
    return <div className="board-page">Loading project board...</div>;
  }

  if (!project) {
    return (
      <div className="board-page">
        <Link to="/dashboard" className="board-page__back">
          &larr; Back to Dashboard
        </Link>
        <div className="board-page__error" role="alert">
          {error || 'Project not found.'}
        </div>
      </div>
    );
  }

  return (
    <div className="board-page">
      <div className="board-page__header">
        <div>
          <Link to="/dashboard" className="board-page__back">
            &larr; Back to Dashboard
          </Link>
          <h1>{project.name}</h1>
          <p>{project.description || 'No description provided.'}</p>
        </div>
        <button
          type="button"
          className="board-page__create-btn"
          onClick={handleOpenCreate}
        >
          + New Task
        </button>
      </div>

      <div className="board-page__progress">
        <div className="board-page__progress-info">
          <span>
            Project Progress ({progress.done} / {progress.total} tasks done)
          </span>
          <span>{progress.percentage}%</span>
        </div>
        <div className="board-page__progress-track">
          <div
            className="board-page__progress-fill"
            style={{ width: `${progress.percentage}%` }}
          />
        </div>
      </div>

      <div className="board-page__filters">
        <input
          type="text"
          placeholder="Search tasks by title or description..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />

        <select
          aria-label="Filter by priority"
          value={priorityFilter}
          onChange={(e) => setPriorityFilter(e.target.value as TaskPriority | '')}
        >
          <option value="">All Priorities</option>
          <option value="high">High</option>
          <option value="medium">Medium</option>
          <option value="low">Low</option>
        </select>

        <select
          aria-label="Filter by assignee"
          value={assigneeFilter}
          onChange={(e) => setAssigneeFilter(e.target.value)}
        >
          <option value="">All Assignees</option>
          {allAssignees.map((assignee) => (
            <option key={assignee} value={assignee}>
              {assignee}
            </option>
          ))}
        </select>

        {hasActiveFilters && (
          <button
            type="button"
            className="board-page__clear-btn"
            onClick={handleClearFilters}
          >
            Clear Filters
          </button>
        )}
      </div>

      {error && (
        <div className="board-page__error" role="alert">
          {error}
        </div>
      )}

      <div className="board-page__columns">
        {COLUMNS.map((col) => {
          const columnTasks = tasks.filter((t) => t.status === col.key);

          return (
            <section key={col.key} className="board-page__column">
              <div className="board-page__column-header">
                <h3>{col.label}</h3>
                <span>{columnTasks.length}</span>
              </div>

              {columnTasks.length === 0 ? (
                <div className="board-page__empty-col">No tasks here</div>
              ) : (
                columnTasks.map((task) => (
                  <TaskCard
                    key={task.id}
                    task={task}
                    onEdit={handleOpenEdit}
                    onDelete={handleDeleteTask}
                    onStatusChange={handleStatusChange}
                  />
                ))
              )}
            </section>
          );
        })}
      </div>

      <TaskFormModal
        isOpen={isModalOpen}
        initialTask={editingTask}
        onClose={() => setIsModalOpen(false)}
        onSubmit={handleFormSubmit}
      />
    </div>
  );
};