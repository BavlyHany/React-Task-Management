import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { ProjectFormModal } from './../ProjectFormModal/ProjectFormModal';
import { Project } from '../../types';

const mockProject: Project = {
  id: 'proj-1',
  name: 'TaskFlow App',
  description: 'Main dashboard system',
  owner_id: 'seed-001',
  created_at: '2026-04-01T10:00:00Z',
  color: '#10b981',
};

describe('ProjectFormModal', () => {
  it('shows validation error when project name is empty', async () => {
    const onSubmit = jest.fn();

    render(
      <ProjectFormModal
        isOpen={true}
        onClose={jest.fn()}
        onSubmit={onSubmit}
      />,
    );

    fireEvent.click(screen.getByRole('button', { name: 'Create Project' }));

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Project name is required.',
    );
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('submits new project data and closes modal in create mode', async () => {
    const onSubmit = jest.fn().mockResolvedValue(undefined);
    const onClose = jest.fn();

    render(
      <ProjectFormModal
        isOpen={true}
        onClose={onClose}
        onSubmit={onSubmit}
      />,
    );

    fireEvent.change(screen.getByLabelText('Project Name'), {
      target: { value: '  Mobile App  ' },
    });
    fireEvent.change(screen.getByLabelText('Description'), {
      target: { value: '  iOS and Android  ' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Create Project' }));

    await waitFor(() => {
      expect(onSubmit).toHaveBeenCalledWith({
        name: 'Mobile App',
        description: 'iOS and Android',
        color: '#4f46e5',
      });
      expect(onClose).toHaveBeenCalled();
    });
  });

  it('populates fields and submits updated data in edit mode', async () => {
    const onSubmit = jest.fn().mockResolvedValue(undefined);

    render(
      <ProjectFormModal
        isOpen={true}
        initialProject={mockProject}
        onClose={jest.fn()}
        onSubmit={onSubmit}
      />,
    );

    expect(screen.getByText('Edit Project')).toBeInTheDocument();
    expect(screen.getByLabelText('Project Name')).toHaveValue('TaskFlow App');
    expect(screen.getByLabelText('Description')).toHaveValue('Main dashboard system');

    fireEvent.change(screen.getByLabelText('Project Name'), {
      target: { value: 'TaskFlow v2' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Save Changes' }));

    await waitFor(() => {
      expect(onSubmit).toHaveBeenCalledWith({
        name: 'TaskFlow v2',
        description: 'Main dashboard system',
        color: '#10b981',
      });
    });
  });
});