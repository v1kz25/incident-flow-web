import { Component, OnInit, inject, signal } from '@angular/core';
import { readApiError } from '../../core/api-error';
import { DirectoryService } from '../../core/directory.service';
import { ROLE_LABELS, UserDetail } from '../../core/models';

@Component({
  selector: 'app-user-list',
  templateUrl: './user-list.html',
  styleUrl: './user-list.css',
})
export class UserList implements OnInit {
  private readonly directory = inject(DirectoryService);

  protected readonly loading = signal(true);
  protected readonly errorMessage = signal<string | null>(null);
  protected readonly users = signal<UserDetail[]>([]);
  protected readonly roleLabels = ROLE_LABELS;

  ngOnInit(): void {
    this.load();
  }

  protected load(): void {
    this.loading.set(true);
    this.errorMessage.set(null);
    this.directory.listUsers().subscribe({
      next: (users) => {
        this.users.set(users);
        this.loading.set(false);
      },
      error: (error: unknown) => {
        this.loading.set(false);
        this.errorMessage.set(readApiError(error, 'No se pudieron cargar los usuarios.'));
      },
    });
  }
}
