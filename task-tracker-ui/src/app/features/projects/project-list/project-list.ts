import { RouterLink } from '@angular/router';

import { Component, OnInit, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { MatDialog } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { AuthService } from '../../../Core/services/auth';
import { ProjectService } from '../../../Core/services/project.service';
import { Project } from '../../../Core/models/project.model';
import { ConfirmDialog } from '../../../shared/confirm-dialog/confirm-dialog';
import { ProjectFormDialog } from '../project-form-dialog/project-form-dialog';
// imports: [RouterLink, DatePipe, MatCardModule, ...],

@Component({
  selector: 'app-project-list',
  imports: [RouterLink,DatePipe, MatCardModule, MatButtonModule, MatIconModule, MatProgressSpinnerModule],
  templateUrl: './project-list.html',
  styleUrl: './project-list.css'
})
export class ProjectList implements OnInit {
  private service = inject(ProjectService);
  private auth = inject(AuthService);
  private dialog = inject(MatDialog);
  private snack = inject(MatSnackBar);

  projects = signal<Project[]>([]);
  loading = signal(true);
  error = signal('');

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.loading.set(true);
    this.error.set('');

    this.service.getAll().subscribe({
      next: data => {
        this.projects.set(data);
        this.loading.set(false);
      },
      error: () => {
        this.error.set('Failed to load projects');
        this.loading.set(false);
      }
    });
  }

  isOwner(project: Project): boolean {
    return project.ownerId === this.auth.user()?.userId;
  }

  openForm(project: Project | null = null): void {
    this.dialog
      .open(ProjectFormDialog, { width: '480px', data: project })
      .afterClosed()
      .subscribe(result => {
        if (result) {
          this.snack.open(project ? 'Project updated' : 'Project created', 'OK', { duration: 3000 });
          this.load();
        }
      });
  }

  remove(project: Project): void {
    this.dialog
      .open(ConfirmDialog, {
        data: {
          title: 'Delete project',
          message: `Delete "${project.name}" and all its tasks? This can't be undone.`,
          confirmText: 'Delete'
        }
      })
      .afterClosed()
      .subscribe(confirmed => {
        if (!confirmed) return;

        this.service.delete(project.id).subscribe({
          next: () => {
            this.projects.update(list => list.filter(p => p.id !== project.id));
            this.snack.open('Project deleted', 'OK', { duration: 3000 });
          },
          error: () => this.snack.open('Delete failed', 'OK', { duration: 3000 })
        });
      });
  }
}