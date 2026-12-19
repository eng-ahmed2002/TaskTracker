export type TaskStatus = 'ToDo' | 'InProgress' | 'Done';
export type TaskPriority = 'Low' | 'Medium' | 'High';

export interface TaskItem {
  id: number;
  title: string;
  description: string | null;
  status: TaskStatus;
  priority: TaskPriority;
  dueDate: string | null;
  projectId: number;
  assignedToId: string | null;
  assignedToName: string | null;
  commentsCount: number;
  createdAt: string;
}

export interface SaveTask {
  title: string;
  description: string | null;
  priority: TaskPriority;
  dueDate: string | null;
  assignedToId: string | null;
}

export interface PagedResult<T> {
  items: T[];
  totalCount: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export interface TaskQuery {
  page?: number;
  pageSize?: number;
  search?: string;
  status?: TaskStatus;
  priority?: TaskPriority;
  sortBy?: string;
  descending?: boolean;
}