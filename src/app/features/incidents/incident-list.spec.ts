import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { openIncident } from '../../testing/fixtures';
import { IncidentList } from './incident-list';

describe('IncidentList', () => {
  let http: HttpTestingController;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [IncidentList],
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    http.verify();
  });

  it('muestra los incidentes devueltos por la API', async () => {
    const fixture = TestBed.createComponent(IncidentList);
    fixture.detectChanges();
    http.expectOne('/api/incidents').flush([openIncident]);
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain('Caída del portal');
    expect(fixture.nativeElement.textContent).toContain('Alta');
    expect(fixture.nativeElement.textContent).toContain('Abierto');
  });

  it('informa cuando no hay incidentes', async () => {
    const fixture = TestBed.createComponent(IncidentList);
    fixture.detectChanges();
    http.expectOne('/api/incidents').flush([]);
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain(
      'No hay incidentes visibles para tu cuenta.',
    );
  });

  it('muestra el error si la petición no está autorizada', async () => {
    const fixture = TestBed.createComponent(IncidentList);
    fixture.detectChanges();
    http
      .expectOne('/api/incidents')
      .flush(
        { message: 'Debes iniciar sesión para acceder a este recurso' },
        { status: 401, statusText: 'Unauthorized' },
      );
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain(
      'Debes iniciar sesión para acceder a este recurso',
    );
  });
});
