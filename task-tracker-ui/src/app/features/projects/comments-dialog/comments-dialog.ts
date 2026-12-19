import { Component, OnInit, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogModule } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { CommentService } from '../../../Core/services/comment.service';
import { AuthService } from '../../../Core/services/auth';
import { CommentItem } from '../../../Core/models/comment.model';

export interface CommentsDialogData {
  projectId: number;
  taskId: number;
  taskTitle: string;
}

@Component({
  selector: 'app-comments-dialog',
  imports: [
    DatePipe, ReactiveFormsModule, MatDialogModule, MatFormFieldModule,
    MatInputModule, MatButtonModule, MatIconModule
  ],
  templateUrl: './comments-dialog.html',
  styleUrl: './comments-dialog.css'
})
export class CommentsDialog implements OnInit {
  private service = inject(CommentService);
  private auth = inject(AuthService);
  private fb = inject(FormBuilder);
  data = inject<CommentsDialogData>(MAT_DIALOG_DATA);

  comments = signal<CommentItem[]>([]);
  errorMessage = signal('');
  // عدد التعليقات اتغيّر؟ عشان نحدّث الكارت بعد القفل
  changed = false;

  form = this.fb.nonNullable.group({
    content: ['', [Validators.required, Validators.maxLength(1000)]]
  });

  ngOnInit(): void {
    this.service.getAll(this.data.projectId, this.data.taskId)
      .subscribe(c => this.comments.set(c));
  }

  isMine(c: CommentItem): boolean {
    return c.authorId === this.auth.user()?.userId;
  }

  add(): void {
    if (this.form.invalid) return;
    this.errorMessage.set('');

    this.service.create(this.data.projectId, this.data.taskId, this.form.getRawValue().content)
      .subscribe({
        next: c => {
          this.comments.update(list => [...list, c]);
          this.form.reset();
          this.changed = true;
        },
        error: err => this.errorMessage.set(err.error?.message ?? 'Failed to add comment')
      });
  }

  remove(c: CommentItem): void {
    this.service.delete(this.data.projectId, this.data.taskId, c.id).subscribe({
      next: () => {
        this.comments.update(list => list.filter(x => x.id !== c.id));
        this.changed = true;
      },
      error: () => this.errorMessage.set('Failed to delete comment')
    });
  }
}