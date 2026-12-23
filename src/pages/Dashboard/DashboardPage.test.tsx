import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { DashboardPage } from './DashboardPage';
import { fetchProjects } from '../../api/api';
import { Project } from '../../types';

jest.mock('../../api/api');

const mockedFetchProjects = fetchProjects as jest.MockedFunction<
  typeof fetchProjects
>;

const mockProjects: Project[] = [
  {
    id: 'proj-1',
    name: 'TaskFlow App',
    description: 'Main product dashboard',
    owner_id: 'seed-001',
    created_at: '2026-04-01T10:00:00Z',
    task_count: 4,
    done_count: 2,
  },
  {
    id: 'proj-2',
    name: 'Marketing Site',
    description: 'Landing page redesign',
    owner_id: 'seed-001',
    created_at: '2026-04-02T10:00:00Z',
    task_count: 1,
    done_count: 1,
  },
];

describe('DashboardPage', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders projects and calculates overall stats correctly', async () => {
    mockedFetchProjects.mockResolvedValueOnce(mockProjects);

    render(
      <MemoryRouter>
        <DashboardPage />
      </MemoryRouter>,
    );

    expect(await screen.findByText('TaskFlow App')).toBeInTheDocument();
    expect(screen.getByText('Marketing Site')).toBeInTheDocument();
    expect(screen.getByText('2 / 4 tasks completed')).toBeInTheDocument();
    expect(screen.getByText('50%')).toBeInTheDocument();
    expect(screen.getByText('60%')).toBeInTheDocument();
  });

  it('renders empty state when there are no projects', async () => {
    mockedFetchProjects.mockResolvedValueOnce([]);

    render(
      <MemoryRouter>
        <DashboardPage />
      </MemoryRouter>,
    );

    expect(
      await screen.findByText(/No projects yet/i),
    ).toBeInTheDocument();
  });

  it('renders error alert when fetching projects fails', async () => {
    mockedFetchProjects.mockRejectedValueOnce(new Error('Network error'));

    render(
      <MemoryRouter>
        <DashboardPage />
      </MemoryRouter>,
    );

    expect(await screen.findByRole('alert')).toHaveTextContent('Network error');
  });
});