import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { TaskService } from '../../../Core/services/task.service';
import { Member } from '../../../Core/models/project.model';
import { TaskItem, TaskPriority } from '../../../Core/models/task.model';

export interface TaskDialogData {
  projectId: number;
  members: Member[];
  task: TaskItem | null; // null = إضافة
}

@Component({
  selector: 'app-task-form-dialog',
  imports: [
    ReactiveFormsModule, MatDialogModule, MatFormFieldModule, MatInputModule,
    MatSelectModule, MatButtonModule, MatDatepickerModule, MatNativeDateModule,
    MatProgressSpinnerModule
  ],
  templateUrl: './task-form-dialog.html',
  styleUrl: './task-form-dialog.css'
})
export class TaskFormDialog {
  private fb = inject(FormBuilder);
  private service = inject(TaskService);
  private ref = inject<MatDialogRef<TaskFormDialog, TaskItem>>(MatDialogRef);
  data = inject<TaskDialogData>(MAT_DIALOG_DATA);

  priorities: TaskPriority[] = ['Low', 'Medium', 'High'];
  loading = signal(false);
  errorMessage = signal('');

  form = this.fb.nonNullable.group({
    title: [this.data.task?.title ?? '', [Validators.required, Validators.maxLength(200)]],
    description: [this.data.task?.description ?? '', [Validators.maxLength(1000)]],
    priority: [this.data.task?.priority ?? ('Medium' as TaskPriority)],
    dueDate: [this.data.task?.dueDate ? new Date(this.data.task.dueDate) : (null as Date | null)],
    assignedToId: [this.data.task?.assignedToId ?? ('' as string)]
  });

  save(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.loading.set(true);
    this.errorMessage.set('');

    const v = this.form.getRawValue();
    const payload = {
      title: v.title,
      description: v.description || null,
      priority: v.priority,
      dueDate: v.dueDate ? v.dueDate.toISOString() : null,
      assignedToId: v.assignedToId || null
    };

    const request = this.data.task
      ? this.service.update(this.data.projectId, this.data.task.id, payload)
      : this.service.create(this.data.projectId, payload);

    request.subscribe({
      next: task => this.ref.close(task),
      error: err => {
        this.loading.set(false);
        this.errorMessage.set(err.error?.message ?? 'Something went wrong');
      }
    });
  }
}