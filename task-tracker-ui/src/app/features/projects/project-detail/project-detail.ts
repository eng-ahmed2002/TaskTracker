import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { debounceTime, distinctUntilChanged } from 'rxjs';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { TaskPriority } from '../../../Core/models/task.model';
import { CommentsDialog } from '../comments-dialog/comments-dialog';
import { CdkDragDrop, DragDropModule, moveItemInArray, transferArrayItem } from '@angular/cdk/drag-drop';
import { MatSnackBar } from '@angular/material/snack-bar';
import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatCardModule } from '@angular/material/card';
import { MatDialog } from '@angular/material/dialog';
import { AuthService } from '../../../Core/services/auth';
import { ConfirmDialog } from '../../../shared/confirm-dialog/confirm-dialog';
import { TaskFormDialog } from '../task-form-dialog/task-form-dialog';
import { MembersDialog } from '../members-dialog/members-dialog';
import { Member } from '../../../Core/models/project.model';import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { DatePipe } from '@angular/common';
import { ProjectService } from '../../../Core/services/project.service';
import { TaskService } from '../../../Core/services/task.service';
import { Project } from '../../../Core/models/project.model';
import { TaskItem, TaskStatus } from '../../../Core/models/task.model';

interface Column {
  status: TaskStatus;
  title: string;
}

@Component({
  selector: 'app-project-detail',
  imports: [
    RouterLink, DatePipe,DragDropModule, MatButtonModule, MatIconModule, MatCardModule,
    MatProgressSpinnerModule ,ReactiveFormsModule, MatFormFieldModule, MatInputModule, MatSelectModule
  ],
  templateUrl: './project-detail.html',
styleUrl: './project-detail.css'
})
export class ProjectDetail implements OnInit {
  private route = inject(ActivatedRoute);
  private projectService = inject(ProjectService);
  private taskService = inject(TaskService);
  private dialog = inject(MatDialog);
  private auth = inject(AuthService);

members: Member[] = [];

get isOwner(): boolean {
  return this.project()?.ownerId === this.auth.user()?.userId;
}

  projectId = Number(this.route.snapshot.paramMap.get('id'));

  project = signal<Project | null>(null);
  tasks = signal<TaskItem[]>([]);
  loading = signal(true);
  error = signal('');

  columns: Column[] = [
    { status: 'ToDo', title: 'To Do' },
    { status: 'InProgress', title: 'In Progress' },
    { status: 'Done', title: 'Done' }
  ];

  // تاسكات كل عمود
  private snack = inject(MatSnackBar);

// كل عمود Array لوحده (الـ CDK بيعدّل عليهم مباشرة)
lists = signal<Record<TaskStatus, TaskItem[]>>({ ToDo: [], InProgress: [], Done: [] });

private splitIntoColumns(items: TaskItem[]): void {
  this.lists.set({
    ToDo: items.filter(t => t.status === 'ToDo'),
    InProgress: items.filter(t => t.status === 'InProgress'),
    Done: items.filter(t => t.status === 'Done')
  });
}

drop(event: CdkDragDrop<TaskItem[]>, targetStatus: TaskStatus): void {
  // نفس العمود: ترتيب بس
  if (event.previousContainer === event.container) {
    moveItemInArray(event.container.data, event.previousIndex, event.currentIndex);
    return;
  }

  const task = event.previousContainer.data[event.previousIndex];
  const oldStatus = task.status;

  // تحديث فوري في الواجهة (Optimistic Update)
  transferArrayItem(
    event.previousContainer.data,
    event.container.data,
    event.previousIndex,
    event.currentIndex
  );
  task.status = targetStatus;

  // وبعدين نبلّغ الـ API
  this.taskService.updateStatus(this.projectId, task.id, targetStatus).subscribe({
    error: () => {
      // لو فشل، نرجّع التاسك لمكانه
      transferArrayItem(
        event.container.data,
        event.previousContainer.data,
        event.currentIndex,
        event.previousIndex
      );
      task.status = oldStatus;
      this.snack.open('Failed to move task', 'OK', { duration: 3000 });
    }
  });
}

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.loading.set(true);
    this.error.set('');

    this.projectService.getById(this.projectId).subscribe({
      next: project => {
        this.project.set(project);
        this.projectService.getMembers(this.projectId).subscribe(m => (this.members = m));
        this.loadTasks();
      },
      error: () => {
        this.error.set('Project not found or you do not have access');
        this.loading.set(false);
      }
    });
  }

  private loadTasks(): void {
  this.taskService.getAll(this.projectId, {
    pageSize: 50,
    sortBy: 'createdAt',
    descending: false,
    search: this.search.value,
    priority: this.priority.value || undefined
  }).subscribe({
    next: result => {
      this.splitIntoColumns(result.items);
      this.loading.set(false);
    },
    error: () => {
      this.error.set('Failed to load tasks');
      this.loading.set(false);
    }
  });
}
 private allTasks(): TaskItem[] {
  const l = this.lists();
  return [...l.ToDo, ...l.InProgress, ...l.Done];
}

openTaskForm(task: TaskItem | null = null): void {
  this.dialog
    .open(TaskFormDialog, {
      width: '520px',
      data: { projectId: this.projectId, members: this.members, task }
    })
    .afterClosed()
    .subscribe(result => {
      if (!result) return;
      this.snack.open(task ? 'Task updated' : 'Task created', 'OK', { duration: 3000 });
      this.loadTasks();
    });
}

deleteTask(task: TaskItem): void {
  this.dialog
    .open(ConfirmDialog, {
      data: { title: 'Delete task', message: `Delete "${task.title}"?`, confirmText: 'Delete' }
    })
    .afterClosed()
    .subscribe(ok => {
      if (!ok) return;
      this.taskService.delete(this.projectId, task.id).subscribe({
        next: () => {
          this.snack.open('Task deleted', 'OK', { duration: 3000 });
          this.loadTasks();
        },
        error: () => this.snack.open('Delete failed', 'OK', { duration: 3000 })
      });
    });
}

  openMembers(): void {
    this.dialog
      .open(MembersDialog, {
        width: '480px',
        data: { projectId: this.projectId, isOwner: this.isOwner }
      })
      .afterClosed()
      .subscribe(() => {
        this.projectService.getMembers(this.projectId).subscribe(m => (this.members = m));
      });
  }
  openComments(task: TaskItem): void {
    this.dialog
      .open(CommentsDialog, {
        width: '520px',
        data: { projectId: this.projectId, taskId: task.id, taskTitle: task.title }
      })
      .afterClosed()
      .subscribe(changed => {
        if (changed) this.loadTasks();
      });
  }
  search = new FormControl('', { nonNullable: true });
priority = new FormControl<TaskPriority | ''>('', { nonNullable: true });

constructor() {
  // نستنى المستخدم يخلّص كتابة 400ms قبل ما نبعت Request
  this.search.valueChanges
    .pipe(debounceTime(400), distinctUntilChanged(), takeUntilDestroyed())
    .subscribe(() => this.loadTasks());

  this.priority.valueChanges
    .pipe(takeUntilDestroyed())
    .subscribe(() => this.loadTasks());
  }
}