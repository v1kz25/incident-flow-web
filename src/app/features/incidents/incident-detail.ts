import { DatePipe } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { readApiError } from '../../core/api-error';
import { IncidentService } from '../../core/incident.service';
import { Incident, SEVERITY_LABELS, STATUS_LABELS } from '../../core/models';

@Component({
  selector: 'app-incident-detail',
  imports: [RouterLink, DatePipe],
  templateUrl: './incident-detail.html',
  styleUrl: './incident-detail.css',
})
export class IncidentDetail implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly incidentsApi = inject(IncidentService);

  protected readonly loading = signal(true);
  protected readonly errorMessage = signal<string | null>(null);
  protected readonly incident = signal<Incident | null>(null);
  protected readonly severityLabels = SEVERITY_LABELS;
  protected readonly statusLabels = STATUS_LABELS;

  ngOnInit(): void {
    this.load();
  }

  protected load(): void {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    if (!Number.isInteger(id) || id <= 0) {
      this.loading.set(false);
      this.errorMessage.set('El identificador del incidente no es válido.');
      return;
    }

    this.loading.set(true);
    this.errorMessage.set(null);
    this.incidentsApi.getById(id).subscribe({
      next: (incident) => {
        this.incident.set(incident);
        this.loading.set(false);
      },
      error: (error: unknown) => {
        this.loading.set(false);
        this.incident.set(null);
        this.errorMessage.set(readApiError(error, 'No se pudo cargar el incidente.'));
      },
    });
  }
}
