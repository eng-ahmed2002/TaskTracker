import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { PagedResult, SaveTask, TaskItem, TaskQuery, TaskStatus } from '../models/task.model';

@Injectable({ providedIn: 'root' })
export class TaskService {
  private http = inject(HttpClient);

  private url(projectId: number): string {
    return `${environment.apiUrl}/projects/${projectId}/tasks`;
  }

  getAll(projectId: number, query: TaskQuery = {}): Observable<PagedResult<TaskItem>> {
    let params = new HttpParams();
    for (const [key, value] of Object.entries(query)) {
      if (value !== undefined && value !== null && value !== '') {
        params = params.set(key, String(value));
      }
    }
    return this.http.get<PagedResult<TaskItem>>(this.url(projectId), { params });
  }

  create(projectId: number, data: SaveTask): Observable<TaskItem> {
    return this.http.post<TaskItem>(this.url(projectId), data);
  }

  update(projectId: number, taskId: number, data: SaveTask): Observable<TaskItem> {
    return this.http.put<TaskItem>(`${this.url(projectId)}/${taskId}`, data);
  }

  updateStatus(projectId: number, taskId: number, status: TaskStatus): Observable<TaskItem> {
    return this.http.patch<TaskItem>(`${this.url(projectId)}/${taskId}/status`, { status });
  }

  delete(projectId: number, taskId: number): Observable<void> {
    return this.http.delete<void>(`${this.url(projectId)}/${taskId}`);
  }
}