import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { CommentItem } from '../models/comment.model';

@Injectable({ providedIn: 'root' })
export class CommentService {
  private http = inject(HttpClient);

  private url(projectId: number, taskId: number): string {
    return `${environment.apiUrl}/projects/${projectId}/tasks/${taskId}/comments`;
  }

  getAll(projectId: number, taskId: number): Observable<CommentItem[]> {
    return this.http.get<CommentItem[]>(this.url(projectId, taskId));
  }

  create(projectId: number, taskId: number, content: string): Observable<CommentItem> {
    return this.http.post<CommentItem>(this.url(projectId, taskId), { content });
  }

  delete(projectId: number, taskId: number, commentId: number): Observable<void> {
    return this.http.delete<void>(`${this.url(projectId, taskId)}/${commentId}`);
  }
}