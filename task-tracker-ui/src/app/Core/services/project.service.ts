
import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Member,Project, SaveProject } from '../models/project.model';

@Injectable({ providedIn: 'root' })
export class ProjectService {
  private http = inject(HttpClient);
  private baseUrl = `${environment.apiUrl}/projects`;

  getAll(): Observable<Project[]> {
    return this.http.get<Project[]>(this.baseUrl);
  }

  getById(id: number): Observable<Project> {
    return this.http.get<Project>(`${this.baseUrl}/${id}`);
  }

  create(data: SaveProject): Observable<Project> {
    return this.http.post<Project>(this.baseUrl, data);
  }

  update(id: number, data: SaveProject): Observable<Project> {
    return this.http.put<Project>(`${this.baseUrl}/${id}`, data);
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${id}`);
  }

  getMembers(projectId: number): Observable<Member[]> {
  return this.http.get<Member[]>(`${this.baseUrl}/${projectId}/members`);
}

addMember(projectId: number, email: string): Observable<Member> {
  return this.http.post<Member>(`${this.baseUrl}/${projectId}/members`, { email });
}

removeMember(projectId: number, userId: string): Observable<void> {
  return this.http.delete<void>(`${this.baseUrl}/${projectId}/members/${userId}`);
}
}