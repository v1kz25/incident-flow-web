import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { readApiError } from '../../core/api-error';
import { IncidentService } from '../../core/incident.service';
import { SEVERITIES, SEVERITY_LABELS, Severity } from '../../core/models';

@Component({
  selector: 'app-incident-create',
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './incident-create.html',
  styleUrl: './incident-create.css',
})
export class IncidentCreate {
  private readonly incidentsApi = inject(IncidentService);
  private readonly router = inject(Router);
  private readonly formBuilder = inject(FormBuilder);

  protected readonly submitting = signal(false);
  protected readonly errorMessage = signal<string | null>(null);
  protected readonly severities = SEVERITIES;
  protected readonly severityLabels = SEVERITY_LABELS;

  protected readonly form = this.formBuilder.nonNullable.group({
    title: ['', [Validators.required, Validators.maxLength(160)]],
    description: ['', [Validators.required, Validators.maxLength(4000)]],
    severity: this.formBuilder.nonNullable.control<Severity | ''>('', Validators.required),
  });

  protected submit(): void {
    this.errorMessage.set(null);
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const value = this.form.getRawValue();
    if (value.severity === '') {
      return;
    }

    this.submitting.set(true);
    this.incidentsApi
      .create({
        title: value.title.trim(),
        description: value.description.trim(),
        severity: value.severity,
      })
      .subscribe({
        next: (incident) => {
          this.submitting.set(false);
          void this.router.navigate(['/incidents', incident.id]);
        },
        error: (error: unknown) => {
          this.submitting.set(false);
          this.errorMessage.set(readApiError(error, 'No se pudo crear el incidente.'));
        },
      });
  }
}
