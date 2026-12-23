import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { ActivatedRoute, convertToParamMap, provideRouter } from '@angular/router';
import { openIncident } from '../../testing/fixtures';
import { IncidentDetail } from './incident-detail';

describe('IncidentDetail', () => {
  let http: HttpTestingController;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [IncidentDetail],
      providers: [
        provideRouter([]),
        provideHttpClient(),
        provideHttpClientTesting(),
        {
          provide: ActivatedRoute,
          useValue: { snapshot: { paramMap: convertToParamMap({ id: '10' }) } },
        },
      ],
    }).compileComponents();
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    http.verify();
  });

  it('consulta un incidente OPEN', async () => {
    const fixture = TestBed.createComponent(IncidentDetail);
    fixture.detectChanges();
    http.expectOne('/api/incidents/10').flush(openIncident);
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain('Caída del portal');
    expect(fixture.nativeElement.textContent).toContain('Abierto');
    expect(fixture.nativeElement.textContent).toContain('El login no responde');
  });

  it('muestra el error si el incidente no es visible', async () => {
    const fixture = TestBed.createComponent(IncidentDetail);
    fixture.detectChanges();
    http
      .expectOne('/api/incidents/10')
      .flush(
        { message: 'No existe el incidente con id 10' },
        { status: 404, statusText: 'Not Found' },
      );
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain('No existe el incidente con id 10');
  });
});
