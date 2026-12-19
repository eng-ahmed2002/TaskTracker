import { Component, OnInit, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogModule } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatListModule } from '@angular/material/list';
import { ProjectService } from '../../../Core/services/project.service';
import { Member } from '../../../Core/models/project.model';

export interface MembersDialogData {
  projectId: number;
  isOwner: boolean;
}

@Component({
  selector: 'app-members-dialog',
  imports: [
    ReactiveFormsModule, MatDialogModule, MatFormFieldModule, MatInputModule,
    MatButtonModule, MatIconModule, MatListModule
  ],
  templateUrl: './members-dialog.html',
  styleUrl: './members-dialog.css'
})
export class MembersDialog implements OnInit {
  private service = inject(ProjectService);
  private fb = inject(FormBuilder);
  data = inject<MembersDialogData>(MAT_DIALOG_DATA);

  members = signal<Member[]>([]);
  errorMessage = signal('');

  form = this.fb.nonNullable.group({
    email: ['', [Validators.required, Validators.email]]
  });

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.service.getMembers(this.data.projectId).subscribe(m => this.members.set(m));
  }

  add(): void {
    if (this.form.invalid) return;
    this.errorMessage.set('');

    this.service.addMember(this.data.projectId, this.form.getRawValue().email).subscribe({
      next: () => {
        this.form.reset();
        this.load();
      },
      error: err => this.errorMessage.set(err.error?.message ?? 'Failed to add member')
    });
  }

  remove(m: Member): void {
    this.service.removeMember(this.data.projectId, m.userId).subscribe({
      next: () => this.members.update(list => list.filter(x => x.userId !== m.userId)),
      error: err => this.errorMessage.set(err.error?.message ?? 'Failed to remove member')
    });
  }
}