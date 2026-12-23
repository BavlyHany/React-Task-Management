import React, { useState, useEffect } from 'react';
import { Project, CreateProjectData } from '../../types';
import { Modal } from './../Modal/Modal';
import './ProjectFormModal.scss';

const PROJECT_COLORS = [
  '#4f46e5',
  '#10b981',
  '#f59e0b',
  '#ef4444',
  '#8b5cf6',
  '#06b6d4',
];

interface ProjectFormModalProps {
  isOpen: boolean;
  initialProject?: Project | null;
  onClose: () => void;
  onSubmit: (data: CreateProjectData) => Promise<void>;
}

export const ProjectFormModal: React.FC<ProjectFormModalProps> = ({
  isOpen,
  initialProject,
  onClose,
  onSubmit,
}) => {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [color, setColor] = useState(PROJECT_COLORS[0]);
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setName(initialProject?.name || '');
      setDescription(initialProject?.description || '');
      setColor(initialProject?.color || PROJECT_COLORS[0]);
      setError('');
    }
  }, [isOpen, initialProject]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!name.trim()) {
      setError('Project name is required.');
      return;
    }

    setIsSubmitting(true);
    try {
      await onSubmit({
        name: name.trim(),
        description: description.trim(),
        color,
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
      title={initialProject ? 'Edit Project' : 'New Project'}
      onClose={onClose}
    >
      <form className="project-form" onSubmit={handleSubmit} noValidate>
        {error && (
          <div className="project-form__error" role="alert">
            {error}
          </div>
        )}

        <div className="project-form__field">
          <label htmlFor="project-name">Project Name</label>
          <input
            id="project-name"
            type="text"
            placeholder="e.g., Website Redesign"
            value={name}
            onChange={(e) => setName(e.target.value)}
            disabled={isSubmitting}
          />
        </div>

        <div className="project-form__field">
          <label htmlFor="project-description">Description</label>
          <textarea
            id="project-description"
            rows={3}
            placeholder="Brief overview of the project..."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            disabled={isSubmitting}
          />
        </div>

        <div className="project-form__field">
          <label>Color Tag</label>
          <div className="project-form__colors">
            {PROJECT_COLORS.map((hex) => (
              <button
                key={hex}
                type="button"
                className={`project-form__color-btn ${
                  color === hex ? 'project-form__color-btn--selected' : ''
                }`}
                style={{ backgroundColor: hex }}
                onClick={() => setColor(hex)}
                aria-label={`Select color ${hex}`}
              />
            ))}
          </div>
        </div>

        <div className="project-form__actions">
          <button
            type="button"
            className="project-form__cancel-btn"
            onClick={onClose}
            disabled={isSubmitting}
          >
            Cancel
          </button>
          <button
            type="submit"
            className="project-form__submit-btn"
            disabled={isSubmitting}
          >
            {isSubmitting
              ? 'Saving...'
              : initialProject
                ? 'Save Changes'
                : 'Create Project'}
          </button>
        </div>
      </form>
    </Modal>
  );
};