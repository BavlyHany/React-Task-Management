import React, { useEffect, useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { Project, CreateProjectData } from '../../types';
import {
  fetchProjects,
  createProject,
  updateProject,
  deleteProject,
} from '../../api/api';
import { ProjectFormModal } from '../../components/ProjectFormModal/ProjectFormModal';
import './DashboardPage.scss';

export const DashboardPage: React.FC = () => {
  const navigate = useNavigate();

  const [projects, setProjects] = useState<Project[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProject, setEditingProject] = useState<Project | null>(null);

  const loadProjects = async () => {
    setIsLoading(true);
    setError('');
    try {
      const data = await fetchProjects();
      setProjects(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load projects.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadProjects();
  }, []);

  const stats = useMemo(() => {
    const totalProjects = projects.length;
    const totalTasks = projects.reduce((sum, p) => sum + (p.task_count || 0), 0);
    const completedTasks = projects.reduce((sum, p) => sum + (p.done_count || 0), 0);
    const completionRate =
      totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

    return { totalProjects, totalTasks, completedTasks, completionRate };
  }, [projects]);

  const handleOpenCreate = () => {
    setEditingProject(null);
    setIsModalOpen(true);
  };

  const handleOpenEdit = (e: React.MouseEvent, project: Project) => {
    e.stopPropagation();
    setEditingProject(project);
    setIsModalOpen(true);
  };

  const handleDelete = async (e: React.MouseEvent, projectId: string) => {
    e.stopPropagation();
    const confirmed = window.confirm(
      'Are you sure you want to delete this project and all its tasks?',
    );
    if (!confirmed) return;

    try {
      await deleteProject(projectId);
      setProjects((prev) => prev.filter((p) => p.id !== projectId));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete project.');
    }
  };

  const handleFormSubmit = async (data: CreateProjectData) => {
    if (editingProject) {
      const updated = await updateProject(editingProject.id, data);
      setProjects((prev) =>
        prev.map((p) =>
          p.id === editingProject.id
            ? {
                ...p,
                ...updated,
              }
            : p,
        ),
      );
    } else {
      const created = await createProject(data);
      setProjects((prev) => [...prev, created]);
    }
  };

  return (
    <div className="dashboard">
      <div className="dashboard__top">
        <div>
          <h1>Projects Dashboard</h1>
          <p>Track progress and manage your workspaces</p>
        </div>
        <button
          type="button"
          className="dashboard__create-btn"
          onClick={handleOpenCreate}
        >
          + New Project
        </button>
      </div>

      <div className="dashboard__stats">
        <div className="dashboard__stat-card">
          <span>Total Projects</span>
          <strong>{stats.totalProjects}</strong>
        </div>
        <div className="dashboard__stat-card">
          <span>Total Tasks</span>
          <strong>{stats.totalTasks}</strong>
        </div>
        <div className="dashboard__stat-card">
          <span>Completed Tasks</span>
          <strong>{stats.completedTasks}</strong>
        </div>
        <div className="dashboard__stat-card">
          <span>Completion Rate</span>
          <strong>{stats.completionRate}%</strong>
        </div>
      </div>

      {error && (
        <div className="dashboard__error" role="alert">
          {error}
        </div>
      )}

      {isLoading ? (
        <div className="dashboard__empty">Loading projects...</div>
      ) : projects.length === 0 ? (
        <div className="dashboard__empty">
          No projects yet. Click &quot;+ New Project&quot; to create your first one.
        </div>
      ) : (
        <div className="dashboard__grid">
          {projects.map((project) => {
            const total = project.task_count || 0;
            const done = project.done_count || 0;
            const percentage = total > 0 ? Math.round((done / total) * 100) : 0;
            const accentColor = project.color || 'var(--primary)';

            return (
              <div
                key={project.id}
                className="project-card"
                style={{ borderTopColor: accentColor }}
                onClick={() => navigate(`/projects/${project.id}`)}
              >
                <div className="project-card__header">
                  <h3>{project.name}</h3>
                  <div className="project-card__actions">
                    <button
                      type="button"
                      className="project-card__action-btn"
                      onClick={(e) => handleOpenEdit(e, project)}
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      className="project-card__action-btn project-card__action-btn--danger"
                      onClick={(e) => handleDelete(e, project.id)}
                    >
                      Delete
                    </button>
                  </div>
                </div>

                <p className="project-card__description">
                  {project.description || 'No description provided.'}
                </p>

                <div className="project-card__progress">
                  <div className="project-card__progress-info">
                    <span>
                      {done} / {total} tasks completed
                    </span>
                    <span>{percentage}%</span>
                  </div>
                  <div className="project-card__progress-track">
                    <div
                      className="project-card__progress-fill"
                      style={{
                        width: `${percentage}%`,
                        backgroundColor: accentColor,
                      }}
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <ProjectFormModal
        isOpen={isModalOpen}
        initialProject={editingProject}
        onClose={() => setIsModalOpen(false)}
        onSubmit={handleFormSubmit}
      />
    </div>
  );
};