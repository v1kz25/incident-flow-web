import { DatePipe } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { readApiError } from '../../core/api-error';
import { IncidentService } from '../../core/incident.service';
import { Incident, SEVERITY_LABELS, STATUS_LABELS } from '../../core/models';

@Component({
  selector: 'app-incident-list',
  imports: [RouterLink, DatePipe],
  templateUrl: './incident-list.html',
  styleUrl: './incident-list.css',
})
export class IncidentList implements OnInit {
  private readonly incidentsApi = inject(IncidentService);

  protected readonly loading = signal(true);
  protected readonly errorMessage = signal<string | null>(null);
  protected readonly incidents = signal<Incident[]>([]);
  protected readonly severityLabels = SEVERITY_LABELS;
  protected readonly statusLabels = STATUS_LABELS;

  ngOnInit(): void {
    this.load();
  }

  protected load(): void {
    this.loading.set(true);
    this.errorMessage.set(null);
    this.incidentsApi.list().subscribe({
      next: (incidents) => {
        this.incidents.set(incidents);
        this.loading.set(false);
      },
      error: (error: unknown) => {
        this.loading.set(false);
        this.errorMessage.set(readApiError(error, 'No se pudieron cargar los incidentes.'));
      },
    });
  }
}
