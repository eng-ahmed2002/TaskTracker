import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { ProjectService } from '../../../Core/services/project.service';
import { Project } from '../../../Core/models/project.model';

@Component({
  selector: 'app-project-form-dialog',
  imports: [
    ReactiveFormsModule, MatDialogModule, MatFormFieldModule,
    MatInputModule, MatButtonModule, MatProgressSpinnerModule
  ],
  templateUrl: './project-form-dialog.html',
  styleUrl: './project-form-dialog.css'
})
export class ProjectFormDialog {
  private fb = inject(FormBuilder);
  private service = inject(ProjectService);
  private ref = inject<MatDialogRef<ProjectFormDialog, Project>>(MatDialogRef);

  // null = إضافة، Project = تعديل
  data = inject<Project | null>(MAT_DIALOG_DATA);

  loading = signal(false);
  errorMessage = signal('');

  form = this.fb.nonNullable.group({
    name: [this.data?.name ?? '', [Validators.required, Validators.maxLength(100)]],
    description: [this.data?.description ?? '', [Validators.maxLength(500)]]
  });

  save(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.loading.set(true);
    this.errorMessage.set('');

    const { name, description } = this.form.getRawValue();
    const payload = { name, description: description || null };

    const request = this.data
      ? this.service.update(this.data.id, payload)
      : this.service.create(payload);

    request.subscribe({
      next: project => this.ref.close(project),
      error: err => {
        this.loading.set(false);
        this.errorMessage.set(err.error?.message ?? 'Something went wrong');
      }
    });
  }
}