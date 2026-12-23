import { Component, OnInit, inject, signal } from '@angular/core';
import { readApiError } from '../../core/api-error';
import { DirectoryService } from '../../core/directory.service';
import { Team } from '../../core/models';

@Component({
  selector: 'app-team-list',
  templateUrl: './team-list.html',
  styleUrl: './team-list.css',
})
export class TeamList implements OnInit {
  private readonly directory = inject(DirectoryService);

  protected readonly loading = signal(true);
  protected readonly errorMessage = signal<string | null>(null);
  protected readonly teams = signal<Team[]>([]);

  ngOnInit(): void {
    this.load();
  }

  protected load(): void {
    this.loading.set(true);
    this.errorMessage.set(null);
    this.directory.listTeams().subscribe({
      next: (teams) => {
        this.teams.set(teams);
        this.loading.set(false);
      },
      error: (error: unknown) => {
        this.loading.set(false);
        this.errorMessage.set(readApiError(error, 'No se pudieron cargar los equipos.'));
      },
    });
  }
}
