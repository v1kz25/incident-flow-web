import { DatePipe } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { isConflict, readApiError, readConflictCurrent } from '../../core/api-error';
import { AuthService } from '../../core/auth.service';
import { DirectoryService } from '../../core/directory.service';
import { canAssignUsers, nextStatus } from '../../core/incident-lifecycle';
import { IncidentService } from '../../core/incident.service';
import {
  Incident,
  SEVERITIES,
  SEVERITY_LABELS,
  STATUS_LABELS,
  Severity,
  Team,
  UserDetail,
} from '../../core/models';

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
  protected readonly conflictMessage = signal<string | null>(null);
  protected readonly incident = signal<Incident | null>(null);
  protected readonly teams = signal<Team[]>([]);
  protected readonly users = signal<UserDetail[]>([]);
  protected readonly savingStatus = signal(false);
  protected readonly savingAssignment = signal(false);
  protected readonly savingEdit = signal(false);
  protected readonly loadingUsers = signal(false);
  protected readonly loadingTeams = signal(false);
  protected readonly severityLabels = SEVERITY_LABELS;
  protected readonly statusLabels = STATUS_LABELS;
  protected readonly severities = SEVERITIES;

  protected readonly canManage = computed(() => canAssignUsers(this.auth.user()?.role));
  protected readonly canEdit = computed(() => {
    const current = this.incident();
    return current !== null && current.status !== 'RESOLVED';
  });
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

  protected readonly editForm = this.formBuilder.nonNullable.group({
    title: ['', [Validators.required, Validators.maxLength(160)]],
    description: ['', [Validators.required, Validators.maxLength(4000)]],
    severity: this.formBuilder.nonNullable.control<Severity>('MEDIUM', Validators.required),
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

  protected saveEdit(): void {
    const current = this.incident();
    if (!current || !this.canEdit()) {
      return;
    }
    if (this.editForm.invalid) {
      this.editForm.markAllAsTouched();
      return;
    }

    const value = this.editForm.getRawValue();
    this.savingEdit.set(true);
    this.clearActionFeedback();
    this.incidentsApi
      .update(current.id, {
        title: value.title.trim(),
        description: value.description.trim(),
        severity: value.severity,
        version: current.version,
      })
      .subscribe({
        next: (incident) => {
          this.applyIncident(incident);
          this.savingEdit.set(false);
          this.actionMessage.set('Incidente actualizado.');
        },
        error: (error: unknown) => {
          this.savingEdit.set(false);
          this.handleMutationError(error, 'No se pudo guardar el incidente.');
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
    this.clearActionFeedback();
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
          this.handleMutationError(error, 'No se pudo cambiar el estado.');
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
    this.clearActionFeedback();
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
          this.handleMutationError(error, 'No se pudo actualizar la asignación.');
        },
      });
  }

  private handleMutationError(error: unknown, fallback: string): void {
    if (isConflict(error)) {
      const current = readConflictCurrent(error);
      if (current) {
        this.applyIncident(current);
      } else {
        this.reloadAfterConflict();
      }
      this.conflictMessage.set(
        'El incidente cambió desde la última lectura. Se muestra el estado actual del servidor; revisa los datos e inténtalo de nuevo.',
      );
      return;
    }
    if (error instanceof HttpErrorResponse && error.status === 403) {
      this.actionError.set(readApiError(error, 'No tienes permiso para realizar esta operación'));
      return;
    }
    this.actionError.set(readApiError(error, fallback));
  }

  private reloadAfterConflict(): void {
    const id = this.incidentId();
    if (id === null) {
      return;
    }
    this.incidentsApi.getById(id).subscribe({
      next: (incident) => this.applyIncident(incident),
    });
  }

  private loadDirectory(): void {
    this.loadingTeams.set(true);
    this.directory.listTeams().subscribe({
      next: (teams) => {
        this.teams.set(teams);
        this.loadingTeams.set(false);
      },
      error: () => {
        this.teams.set([]);
        this.loadingTeams.set(false);
      },
    });
    if (!this.canManage()) {
      this.users.set([]);
      this.loadingUsers.set(false);
      return;
    }
    this.loadingUsers.set(true);
    this.directory.listUsers().subscribe({
      next: (users) => {
        this.users.set(users);
        this.loadingUsers.set(false);
      },
      error: (error: unknown) => {
        this.loadingUsers.set(false);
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
    this.editForm.setValue({
      title: incident.title,
      description: incident.description,
      severity: incident.severity,
    });
  }

  private clearActionFeedback(): void {
    this.actionError.set(null);
    this.actionMessage.set(null);
    this.conflictMessage.set(null);
  }

  private incidentId(): number | null {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    return Number.isInteger(id) && id > 0 ? id : null;
  }
}
