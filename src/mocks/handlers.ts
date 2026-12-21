import { http, HttpResponse } from 'msw';

const BASE_URL = 'http://localhost:4000';

// ─────────────────────────────────────────────────────────────────────────────
// Types
// ─────────────────────────────────────────────────────────────────────────────

interface User {
  id: string;
  name: string;
  email: string;
  password: string;
}

interface PublicUser {
  id: string;
  name: string;
  email: string;
}

interface Project {
  id: string;
  name: string;
  description: string;
  owner_id: string;
  created_at: string;
}

type TaskStatus = 'todo' | 'in_progress' | 'done';

type TaskPriority = 'low' | 'medium' | 'high';

interface TaskRecord {
  id: string;
  project_id: string;
  title: string;
  description: string;
  status: TaskStatus;
  priority: TaskPriority;
  assignee_id: string | null;
  due_date: string | null;
  created_at: string;
  updated_at: string;
}

interface Database {
  users: User[];
  projects: Project[];
  tasks: TaskRecord[];
}

interface RegisterRequest {
  name?: string;
  email?: string;
  password?: string;
}

interface LoginRequest {
  email?: string;
  password?: string;
}

interface CreateProjectRequest {
  name?: string;
  description?: string;
}

interface UpdateProjectRequest {
  name?: string;
  description?: string;
}

interface CreateTaskRequest {
  title?: string;
  description?: string;
  status?: TaskStatus;
  priority?: TaskPriority;
  assignee_id?: string | null;
  due_date?: string | null;
}

type UpdateTaskRequest = Partial<
  Pick<
    TaskRecord,
    | 'title'
    | 'description'
    | 'status'
    | 'priority'
    | 'assignee_id'
    | 'due_date'
  >
>;

interface TokenPayload {
  userId: string;
  exp: number;
}

type ValidationFields = Record<string, string>;

// ─────────────────────────────────────────────────────────────────────────────
// In-memory Database
// ─────────────────────────────────────────────────────────────────────────────
//
// This data is provided to simulate a backend database.
// Students should NOT modify the initial data unless necessary for testing.

const db: Database = {
  users: [
    {
      id: 'seed-001',
      name: 'Test User',
      email: 'test@example.com',
      password: 'password123',
    },
  ],

  projects: [
    {
      id: 'proj-001',
      name: 'TaskFlow App',
      description: 'Main product dashboard and task system',
      owner_id: 'seed-001',
      created_at: '2026-04-01T10:00:00Z',
    },
    {
      id: 'proj-002',
      name: 'Marketing Site',
      description: 'Landing page redesign and SEO updates',
      owner_id: 'seed-001',
      created_at: '2026-04-02T10:00:00Z',
    },
  ],

  tasks: [
    {
      id: 'task-001',
      project_id: 'proj-001',
      title: 'Set up project structure',
      description: 'Follow Vite + React template',
      status: 'done',
      priority: 'high',
      assignee_id: 'seed-001',
      due_date: '2026-04-10',
      created_at: '2026-04-01T10:00:00Z',
      updated_at: '2026-04-10T10:00:00Z',
    },
    {
      id: 'task-002',
      project_id: 'proj-001',
      title: 'Design auth pages',
      description: 'Use AuthPage.css for styling',
      status: 'done',
      priority: 'high',
      assignee_id: 'seed-001',
      due_date: '2026-04-11',
      created_at: '2026-04-01T11:00:00Z',
      updated_at: '2026-04-11T10:00:00Z',
    },
    {
      id: 'task-003',
      project_id: 'proj-001',
      title: 'Build dashboard UI',
      description: 'Cards with color tops and progress bars',
      status: 'in_progress',
      priority: 'medium',
      assignee_id: 'seed-001',
      due_date: '2026-04-14',
      created_at: '2026-04-02T10:00:00Z',
      updated_at: '2026-04-02T10:00:00Z',
    },
    {
      id: 'task-004',
      project_id: 'proj-001',
      title: 'Connect mock API',
      description: 'Wire up MSW handlers',
      status: 'in_progress',
      priority: 'low',
      assignee_id: null,
      due_date: '2026-04-15',
      created_at: '2026-04-02T11:00:00Z',
      updated_at: '2026-04-02T11:00:00Z',
    },
    {
      id: 'task-005',
      project_id: 'proj-001',
      title: 'Write unit tests',
      description: '',
      status: 'todo',
      priority: 'low',
      assignee_id: null,
      due_date: '2026-04-20',
      created_at: '2026-04-03T10:00:00Z',
      updated_at: '2026-04-03T10:00:00Z',
    },
    {
      id: 'task-006',
      project_id: 'proj-002',
      title: 'Redesign landing page',
      description: 'New hero section',
      status: 'in_progress',
      priority: 'high',
      assignee_id: 'seed-001',
      due_date: '2026-04-18',
      created_at: '2026-04-02T10:00:00Z',
      updated_at: '2026-04-02T10:00:00Z',
    },
  ],
};

// ─────────────────────────────────────────────────────────────────────────────
// Utilities
// ─────────────────────────────────────────────────────────────────────────────

const createId = (): string => {

  return `${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;
};

const getCurrentDate = (): string => {
  return new Date().toISOString();
};

const makeToken = (userId: string): string => {

  const payload: TokenPayload = {
    userId,
    exp: Date.now() + 24 * 60 * 60 * 1000,
  };
  return btoa(JSON.stringify(payload));
};

const getPublicUser = (user: User): PublicUser => {

  return {
    id: user.id,
    name: user.name,
    email: user.email,
  };
};

const getUser = (request: Request): User | null => {

  try {
    const authHeader = request.headers.get('Authorization');
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return null;
    }

    const token = authHeader.split(' ')[1];
    if (!token) {
      return null;
    }

    const decoded = JSON.parse(atob(token)) as TokenPayload;
    if (!decoded.userId || !decoded.exp || Date.now() > decoded.exp) {
      return null;
    }

    const user = db.users.find((u) => u.id === decoded.userId);
    return user || null;
  } catch {
    return null;
  }
};

const unauthorized = () => {

  return HttpResponse.json(
    { error: 'unauthorized' },
    { status: 401 },
  );
};

const notFound = () => {

  return HttpResponse.json(
    { error: 'not found' },
    { status: 404 },
  );
};

const forbidden = () => {

  return HttpResponse.json(
    { error: 'forbidden' },
    { status: 403 },
  );
};

const validationError = (fields: ValidationFields) => {

  return HttpResponse.json(
    { error: 'validation failed', fields },
    { status: 400 },
  );
};

const getParam = (
  param: string | readonly string[] | undefined,
): string => {
  if (!param) {
    return '';
  };
  return Array.isArray(param) ? param[0] || '' : String(param);
};

// ─────────────────────────────────────────────────────────────────────────────
// API Handlers
// ─────────────────────────────────────────────────────────────────────────────

export const handlers = [
  // ───────────────────────────────────────────────────────────────────────────
  // AUTHENTICATION
  // ───────────────────────────────────────────────────────────────────────────

  // POST /auth/register
  http.post(`${BASE_URL}/auth/register`, async ({ request }) => {

    const body = (await request.json().catch(() => ({}))) as RegisterRequest;
    const name = body.name?.trim() || '';
    const email = body.email?.trim() || '';
    const password = body.password || '';

    const validationFields: ValidationFields = {};
    if (!name) validationFields.name = 'Name is required';
    if (!email) validationFields.email = 'Email is required';
    if (!password) validationFields.password = 'Password is required';

    if (Object.keys(validationFields).length > 0) {
      return validationError(validationFields);
    }

    const existingUser = db.users.find(
      (user) => user.email.toLowerCase() === email.toLowerCase(),
    );
    if (existingUser) {
      return validationError({ email: 'Email is already registered' });
    }

    const newUser: User = {
      id: createId(),
      name,
      email,
      password,
    };
    db.users.push(newUser);

    const token = makeToken(newUser.id);
    return HttpResponse.json(
      { token, user: getPublicUser(newUser) },
      { status: 201 },
    );
  }),

  // POST /auth/login
  http.post(`${BASE_URL}/auth/login`, async ({ request }) => {

    const body = (await request.json().catch(() => ({}))) as LoginRequest;
    const email = body.email?.trim() || '';
    const password = body.password || '';

    const user = db.users.find(
      (user) =>
        user.email.toLowerCase() === email.toLowerCase() &&
        user.password === password,
    );

    if (!user) {
      return unauthorized();
    }

    const token = makeToken(user.id);
    return HttpResponse.json({ token, user: getPublicUser(user) });
  }),

  // GET /auth/me
  http.get(`${BASE_URL}/auth/me`, ({ request }) => {

    const user = getUser(request);
    if (!user) {
      return unauthorized();
    }
    return HttpResponse.json(getPublicUser(user));
  }),

  // ───────────────────────────────────────────────────────────────────────────
  // PROJECTS
  // ───────────────────────────────────────────────────────────────────────────

  // GET /projects
  http.get(`${BASE_URL}/projects`, ({ request }) => {

    const user = getUser(request);
    if (!user) {
      return unauthorized();
    }
    const userProjects = db.projects
      .filter((project) => project.owner_id === user.id)
      .map((project) => {
        const projectTasks = db.tasks.filter((task) => task.project_id === project.id);
        const doneTasks = projectTasks.filter((task) => task.status === 'done');
        return {
          ...project,
          task_count: projectTasks.length,
          done_count: doneTasks.length,
        };
      });
    return HttpResponse.json({ projects: userProjects });
  }),

  // POST /projects
  http.post(`${BASE_URL}/projects`, async ({ request }) => {

    const user = getUser(request);
    if (!user) { return unauthorized(); }
    const body = (await request.json().catch(() => ({}))) as CreateProjectRequest & { color?: string };
    const name = body.name?.trim() || '';
    const description = body.description?.trim() || '';

    if (!name) {
      return validationError({ name: 'Project name is required' });
    }

    const newProject: Project & { color?: string; task_count?: number; done_count?: number } = {
      id: createId(),
      name,
      description,
      owner_id: user.id,
      created_at: getCurrentDate(),
      ...(body.color ? { color: body.color } : {}),
      task_count: 0,
      done_count: 0,
    };
    db.projects.push(newProject);
    return HttpResponse.json(newProject, { status: 201 });
  }),

  // GET /projects/:id
  http.get(`${BASE_URL}/projects/:id`, ({ request, params }) => {

    const user = getUser(request);
    if (!user) return unauthorized();

    const projectId = getParam(params.id);
    const project = db.projects.find((p) => p.id === projectId);
    if (!project) return notFound();
    if (project.owner_id !== user.id) return forbidden();

    const tasks = db.tasks.filter((task) => task.project_id === project.id);
    return HttpResponse.json({ ...project, tasks });
  }),

  // PATCH /projects/:id
  http.patch(`${BASE_URL}/projects/:id`, async ({ request, params }) => {

    const user = getUser(request);
    if (!user) return unauthorized();
    const projectId = getParam(params.id);
    const project = db.projects.find((p) => p.id === projectId);
    if (!project) return notFound();
    if (project.owner_id !== user.id) return forbidden();
    const body = (await request.json().catch(() => ({}))) as UpdateProjectRequest & { color?: string };
    if (body.name !== undefined) {
      const name = body.name.trim();
      if (!name) {
        return validationError({ name: 'Project name is required' });
      }
      project.name = name;
    }
    if (body.description !== undefined) {
      project.description = body.description.trim();
    }
    if (body.color !== undefined) {
      (project as Project & { color?: string }).color = body.color;
    }
    return HttpResponse.json(project);
  }),

  // DELETE /projects/:id
  http.delete(`${BASE_URL}/projects/:id`, ({ request, params }) => {

    const user = getUser(request);
    if (!user) return unauthorized();

    const projectId = getParam(params.id);
    const project = db.projects.find((p) => p.id === projectId);
    if (!project) return notFound();
    if (project.owner_id !== user.id) return forbidden();

    db.projects.splice(db.projects.indexOf(project), 1);
    db.tasks = db.tasks.filter((task) => task.project_id !== projectId);
    return new HttpResponse(null, { status: 204 });
  }),

  // ───────────────────────────────────────────────────────────────────────────
  // TASKS
  // ───────────────────────────────────────────────────────────────────────────

  // GET /projects/:id/tasks
  http.get(`${BASE_URL}/projects/:id/tasks`, ({ request, params }) => {

    const user = getUser(request);
    if (!user) return unauthorized();
    const projectId = getParam(params.id);
    const project = db.projects.find((p) => p.id === projectId);
    if (!project) return notFound();
    if (project.owner_id !== user.id) return forbidden();

    const url = new URL(request.url);
    const statusFilter = url.searchParams.get('status');
    const priorityFilter = url.searchParams.get('priority');
    const assigneeFilter = url.searchParams.get('assignee');
    const searchFilter = url.searchParams.get('search')?.trim().toLowerCase();

    let tasks = db.tasks.filter((task) => task.project_id === project.id);
    if (statusFilter) {
      tasks = tasks.filter((task) => task.status === statusFilter);
    }
    if (priorityFilter) {
      tasks = tasks.filter((task) => task.priority === priorityFilter);
    }
    if (assigneeFilter) {
      tasks = tasks.filter((task) => task.assignee_id === assigneeFilter);
    }
    if (searchFilter) {
      tasks = tasks.filter(
        (task) =>
          task.title.toLowerCase().includes(searchFilter) ||
          task.description.toLowerCase().includes(searchFilter),
      );
    }
    return HttpResponse.json({ tasks });
  }),

  // POST /projects/:id/tasks
  http.post(
    `${BASE_URL}/projects/:id/tasks`,
    async ({ request, params }) => {

      const user = getUser(request);
      if (!user) return unauthorized();
      const projectId = getParam(params.id);
      const project = db.projects.find((p) => p.id === projectId);
      if (!project) return notFound();
      if (project.owner_id !== user.id) return forbidden();
      const body = (await request.json().catch(() => ({}))) as CreateTaskRequest;
      const title = body.title?.trim() || '';
      if (!title) {
        return validationError({ title: 'Task title is required' });
      }
      const now = getCurrentDate();
      const newTask: TaskRecord = {
        id: createId(),
        project_id: project.id,
        title,
        description: body.description?.trim() || '',
        status: body.status || 'todo',
        priority: body.priority || 'medium',
        assignee_id: body.assignee_id || null,
        due_date: body.due_date || null,
        created_at: now,
        updated_at: now,
      };
      db.tasks.push(newTask);
      return HttpResponse.json(newTask, { status: 201 });
    },
  ),

  // PATCH /tasks/:id
  http.patch(`${BASE_URL}/tasks/:id`, async ({ request, params }) => {

    const user = getUser(request);
    if (!user) return unauthorized();
    const taskId = getParam(params.id);
    const task = db.tasks.find((t) => t.id === taskId);
    if (!task) return notFound();
    const project = db.projects.find((p) => p.id === task.project_id);
    if (!project || project.owner_id !== user.id) return forbidden();
    const body = (await request.json().catch(() => ({}))) as UpdateTaskRequest;
    if (body.title !== undefined) {
      const title = body.title.trim();
      if (!title) {
        return validationError({ title: 'Task title is required' });
      }
      task.title = title;
    }
    if (body.description !== undefined) {
      task.description = body.description.trim();
    }
    if (body.status !== undefined) {
      task.status = body.status;
    }
    if (body.priority !== undefined) {
      task.priority = body.priority;
    }
    if (body.assignee_id !== undefined) {
      task.assignee_id = body.assignee_id;
    }
    if (body.due_date !== undefined) {
      task.due_date = body.due_date;
    }
    task.updated_at = getCurrentDate();
    return HttpResponse.json(task);
  }),

  // DELETE /tasks/:id
  http.delete(`${BASE_URL}/tasks/:id`, ({ request, params }) => {

    const user = getUser(request);
    if (!user) return unauthorized();
    const taskId = getParam(params.id);
    const taskIndex = db.tasks.findIndex((t) => t.id === taskId);
    if (taskIndex === -1) return notFound();
    const task = db.tasks[taskIndex];
    const project = db.projects.find((p) => p.id === task.project_id);
    if (!project || project.owner_id !== user.id) return forbidden();
    db.tasks.splice(taskIndex, 1);
    return new HttpResponse(null, { status: 204 });
  }),
];