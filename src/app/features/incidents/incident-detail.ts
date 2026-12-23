import { DatePipe } from '@angular/common';
import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { readApiError } from '../../core/api-error';
import { AuthService } from '../../core/auth.service';
import { DirectoryService } from '../../core/directory.service';
import { canAssignUsers, nextStatus } from '../../core/incident-lifecycle';
import { IncidentService } from '../../core/incident.service';
import { Incident, SEVERITY_LABELS, STATUS_LABELS, Team, UserDetail } from '../../core/models';

@Component({
  selector: 'app-incident-detail',
  imports: [RouterLink, DatePipe, ReactiveFormsModule],
  templateUrl: './incident-detail.html',
  styleUrl: './incident-detail.css',
})
export class IncidentDetail implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly incidentsApi = inject(IncidentService);
  private readonly directory = inject(DirectoryService);
  private readonly auth = inject(AuthService);
  private readonly formBuilder = inject(FormBuilder);

  protected readonly loading = signal(true);
  protected readonly errorMessage = signal<string | null>(null);
  protected readonly actionError = signal<string | null>(null);
  protected readonly actionMessage = signal<string | null>(null);
  protected readonly incident = signal<Incident | null>(null);
  protected readonly teams = signal<Team[]>([]);
  protected readonly users = signal<UserDetail[]>([]);
  protected readonly savingStatus = signal(false);
  protected readonly savingAssignment = signal(false);
  protected readonly severityLabels = SEVERITY_LABELS;
  protected readonly statusLabels = STATUS_LABELS;

  protected readonly canManage = computed(() => canAssignUsers(this.auth.user()?.role));
  protected readonly allowedNextStatus = computed(() => {
    const current = this.incident();
    return current ? nextStatus(current.status) : null;
  });
  protected readonly assignableUsers = computed(() =>
    this.users().filter((user) => user.role === 'AGENT' || user.role === 'ADMIN'),
  );

  protected readonly assignmentForm = this.formBuilder.nonNullable.group({
    assigneeId: [''],
    teamId: [''],
  });

  ngOnInit(): void {
    this.load();
  }

  protected load(): void {
    const id = this.incidentId();
    if (id === null) {
      this.loading.set(false);
      this.errorMessage.set('El identificador del incidente no es válido.');
      return;
    }

    this.loading.set(true);
    this.errorMessage.set(null);
    this.incidentsApi.getById(id).subscribe({
      next: (incident) => {
        this.applyIncident(incident);
        this.loading.set(false);
        this.loadDirectory();
      },
      error: (error: unknown) => {
        this.loading.set(false);
        this.incident.set(null);
        this.errorMessage.set(readApiError(error, 'No se pudo cargar el incidente.'));
      },
    });
  }

  protected advanceStatus(): void {
    const current = this.incident();
    const next = this.allowedNextStatus();
    if (!current || !next || !this.canManage()) {
      return;
    }

    this.savingStatus.set(true);
    this.actionError.set(null);
    this.actionMessage.set(null);
    this.incidentsApi
      .updateStatus(current.id, { status: next, version: current.version })
      .subscribe({
        next: (incident) => {
          this.applyIncident(incident);
          this.savingStatus.set(false);
          this.actionMessage.set(`El incidente pasó a ${this.statusLabels[incident.status]}.`);
        },
        error: (error: unknown) => {
          this.savingStatus.set(false);
          this.actionError.set(readApiError(error, 'No se pudo cambiar el estado.'));
        },
      });
  }

  protected saveAssignment(): void {
    const current = this.incident();
    if (!current || !this.canManage()) {
      return;
    }

    const raw = this.assignmentForm.getRawValue();
    this.savingAssignment.set(true);
    this.actionError.set(null);
    this.actionMessage.set(null);
    this.incidentsApi
      .assign(current.id, {
        assigneeId: raw.assigneeId === '' ? null : Number(raw.assigneeId),
        teamId: raw.teamId === '' ? null : Number(raw.teamId),
        version: current.version,
      })
      .subscribe({
        next: (incident) => {
          this.applyIncident(incident);
          this.savingAssignment.set(false);
          this.actionMessage.set('Asignación actualizada.');
        },
        error: (error: unknown) => {
          this.savingAssignment.set(false);
          this.actionError.set(readApiError(error, 'No se pudo actualizar la asignación.'));
        },
      });
  }

  private loadDirectory(): void {
    this.directory.listTeams().subscribe({
      next: (teams) => this.teams.set(teams),
      error: () => this.teams.set([]),
    });
    if (!this.canManage()) {
      this.users.set([]);
      return;
    }
    this.directory.listUsers().subscribe({
      next: (users) => this.users.set(users),
      error: (error: unknown) => {
        this.actionError.set(readApiError(error, 'No se pudieron cargar los usuarios.'));
      },
    });
  }

  private applyIncident(incident: Incident): void {
    this.incident.set(incident);
    this.assignmentForm.setValue({
      assigneeId: incident.assignee ? String(incident.assignee.id) : '',
      teamId: incident.team ? String(incident.team.id) : '',
    });
  }

  private incidentId(): number | null {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    return Number.isInteger(id) && id > 0 ? id : null;
  }
}
