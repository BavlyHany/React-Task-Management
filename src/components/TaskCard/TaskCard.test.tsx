import { render, screen, fireEvent } from '@testing-library/react';
import { TaskCard } from './../TaskCard/TaskCard';
import { Task } from '../../types';

const mockTask: Task = {
  id: 'task-1',
  project_id: 'proj-1',
  title: 'Build login page',
  description: 'Add validation and error states',
  status: 'todo',
  priority: 'high',
  assignee_id: 'Ahmed',
  due_date: '2026-12-20',
  created_at: '2026-12-01T10:00:00Z',
  updated_at: '2026-12-01T10:00:00Z',
};

describe('TaskCard', () => {
  it('renders task details correctly', () => {
    render(
      <TaskCard
        task={mockTask}
        onEdit={jest.fn()}
        onDelete={jest.fn()}
        onStatusChange={jest.fn()}
      />,
    );

    expect(screen.getByText('Build login page')).toBeInTheDocument();
    expect(screen.getByText('Add validation and error states')).toBeInTheDocument();
    expect(screen.getByText('high')).toBeInTheDocument();
    expect(screen.getByText('Assignee: Ahmed')).toBeInTheDocument();
    expect(screen.getByText('Due: 2026-12-20')).toBeInTheDocument();
  });

  it('calls onEdit and onDelete when action buttons are clicked', () => {
    const handleEdit = jest.fn();
    const handleDelete = jest.fn();

    render(
      <TaskCard
        task={mockTask}
        onEdit={handleEdit}
        onDelete={handleDelete}
        onStatusChange={jest.fn()}
      />,
    );

    fireEvent.click(screen.getByRole('button', { name: 'Edit' }));
    expect(handleEdit).toHaveBeenCalledWith(mockTask);

    fireEvent.click(screen.getByRole('button', { name: 'Delete' }));
    expect(handleDelete).toHaveBeenCalledWith('task-1');
  });

  it('calls onStatusChange when status dropdown changes', () => {
    const handleStatusChange = jest.fn();

    render(
      <TaskCard
        task={mockTask}
        onEdit={jest.fn()}
        onDelete={jest.fn()}
        onStatusChange={handleStatusChange}
      />,
    );

    const select = screen.getByLabelText('Change status for Build login page');
    fireEvent.change(select, { target: { value: 'done' } });

    expect(handleStatusChange).toHaveBeenCalledWith('task-1', 'done');
  });
});