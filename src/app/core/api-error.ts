import { HttpErrorResponse } from '@angular/common/http';
import { ApiErrorBody } from './models';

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
