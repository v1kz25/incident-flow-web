import { HttpErrorResponse } from '@angular/common/http';
import { readApiError } from './api-error';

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
