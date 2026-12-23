import { HttpErrorResponse } from '@angular/common/http';
import { ApiErrorBody, ConflictResponse, Incident } from './models';

export function readApiError(error: unknown, fallback: string): string {
  if (error instanceof HttpErrorResponse) {
    const body = error.error as ApiErrorBody | string | null;
    if (
      body &&
      typeof body === 'object' &&
      typeof body.message === 'string' &&
      body.message.trim()
    ) {
      return body.message;
    }
    if (error.status === 0) {
      return 'No se pudo conectar con la API. Comprueba que el servidor esté en marcha.';
    }
    if (error.status === 401) {
      return 'Debes iniciar sesión para acceder a este recurso';
    }
    if (error.status === 403) {
      return 'No tienes permiso para realizar esta operación';
    }
  }
  return fallback;
}

export function isConflict(error: unknown): boolean {
  return error instanceof HttpErrorResponse && error.status === 409;
}

export function readConflictCurrent(error: unknown): Incident | null {
  if (!isConflict(error) || !(error instanceof HttpErrorResponse)) {
    return null;
  }
  const body = error.error as ConflictResponse | null;
  if (body && typeof body === 'object' && body.current && typeof body.current.id === 'number') {
    return body.current;
  }
  return null;
}
