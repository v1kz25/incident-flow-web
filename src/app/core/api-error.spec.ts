import { HttpErrorResponse } from '@angular/common/http';
import { isConflict, readApiError, readConflictCurrent } from './api-error';
import { openIncident } from '../testing/fixtures';

describe('readApiError', () => {
  it('usa el mensaje de la API cuando existe', () => {
    const error = new HttpErrorResponse({
      status: 400,
      error: { message: 'El título es obligatorio' },
    });
    expect(readApiError(error, 'fallback')).toBe('El título es obligatorio');
  });

  it('explica un fallo de red', () => {
    const error = new HttpErrorResponse({ status: 0 });
    expect(readApiError(error, 'fallback')).toContain('No se pudo conectar con la API');
  });
});

describe('conflict helpers', () => {
  it('recupera el incidente actual de un 409', () => {
    const error = new HttpErrorResponse({
      status: 409,
      error: {
        message:
          'El incidente cambió desde la última lectura. Recarga los datos e inténtalo de nuevo.',
        current: { ...openIncident, title: 'Título de Nora', version: 1 },
      },
    });

    expect(isConflict(error)).toBe(true);
    expect(readConflictCurrent(error)?.title).toBe('Título de Nora');
    expect(readConflictCurrent(error)?.version).toBe(1);
  });
});
