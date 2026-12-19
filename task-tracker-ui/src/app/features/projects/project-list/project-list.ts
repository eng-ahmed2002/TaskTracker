import { Component, inject } from '@angular/core';
import { AuthService } from '../../../Core/services/auth';

@Component({
  selector: 'app-project-list',
  templateUrl: './project-list.html'
})
export class ProjectList {
  auth = inject(AuthService);
}