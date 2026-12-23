import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { openIncident } from '../../testing/fixtures';
import { IncidentCreate } from './incident-create';

describe('IncidentCreate', () => {
  let http: HttpTestingController;
  let router: Router;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [IncidentCreate],
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();
    http = TestBed.inject(HttpTestingController);
    router = TestBed.inject(Router);
    vi.spyOn(router, 'navigate').mockResolvedValue(true);
  });

  afterEach(() => {
    http.verify();
  });

  it('exige título, descripción y severidad', async () => {
    const fixture = TestBed.createComponent(IncidentCreate);
    fixture.detectChanges();
    fixture.nativeElement.querySelector('form').dispatchEvent(new Event('submit'));
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain('El título es obligatorio');
    expect(fixture.nativeElement.textContent).toContain('La descripción es obligatoria');
    expect(fixture.nativeElement.textContent).toContain('La severidad es obligatoria');
  });

  it('crea un incidente OPEN y abre el detalle', async () => {
    const fixture = TestBed.createComponent(IncidentCreate);
    fixture.detectChanges();

    setValue(fixture.nativeElement, '#title', 'Caída del portal');
    setValue(fixture.nativeElement, '#description', 'El login no responde');
    const severity = fixture.nativeElement.querySelector('#severity') as HTMLSelectElement;
    severity.value = 'HIGH';
    severity.dispatchEvent(new Event('change'));
    fixture.detectChanges();

    fixture.nativeElement.querySelector('form').dispatchEvent(new Event('submit'));
    const req = http.expectOne('/api/incidents');
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual({
      title: 'Caída del portal',
      description: 'El login no responde',
      severity: 'HIGH',
    });
    req.flush(openIncident);
    await fixture.whenStable();

    expect(router.navigate).toHaveBeenCalledWith(['/incidents', 10]);
  });
});

function setValue(root: HTMLElement, selector: string, value: string): void {
  const field = root.querySelector(selector) as HTMLInputElement | HTMLTextAreaElement;
  field.value = value;
  field.dispatchEvent(new Event('input'));
}
