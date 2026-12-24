import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { ActivatedRoute, convertToParamMap, provideRouter } from '@angular/router';
import { AuthService } from '../../core/auth.service';
import { agent, openIncident, requester } from '../../testing/fixtures';
import { IncidentDetail } from './incident-detail';

describe('IncidentDetail', () => {
  let http: HttpTestingController;
  let auth: AuthService;

  beforeEach(async () => {
    sessionStorage.clear();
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
    auth = TestBed.inject(AuthService);
  });

  afterEach(() => {
    http.verify();
    sessionStorage.clear();
  });

  it('consulta un incidente OPEN y su asignación', async () => {
    const fixture = TestBed.createComponent(IncidentDetail);
    fixture.detectChanges();
    http.expectOne('/api/incidents/10').flush(openIncident);
    http.expectOne('/api/teams').flush([{ id: 1, name: 'Soporte' }]);
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain('Caída del portal');
    expect(fixture.nativeElement.textContent).toContain('Abierto');
    expect(fixture.nativeElement.textContent).toContain('Sin asignar');
    expect(fixture.nativeElement.textContent).toContain(
      'Solo un agente o administrador puede cambiar el estado o la asignación.',
    );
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

  it('permite a un agente avanzar el estado y asignar responsable', async () => {
    auth.login({ email: agent.email, password: 'agent123' }).subscribe();
    http
      .expectOne('/api/auth/login')
      .flush({ token: 'jwt-token', tokenType: 'Bearer', user: agent });

    const fixture = TestBed.createComponent(IncidentDetail);
    fixture.detectChanges();
    http.expectOne('/api/incidents/10').flush(openIncident);
    http.expectOne('/api/teams').flush([{ id: 1, name: 'Soporte' }]);
    http.expectOne('/api/users').flush([
      { ...agent, team: { id: 1, name: 'Soporte' } },
      { ...requester, team: null },
    ]);
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();

    const advance = [...fixture.nativeElement.querySelectorAll('button')].find((button) =>
      (button as HTMLButtonElement).textContent?.includes('Pasar a En investigación'),
    ) as HTMLButtonElement;
    advance.click();
    const statusReq = http.expectOne('/api/incidents/10/status');
    expect(statusReq.request.body).toEqual({ status: 'INVESTIGATING', version: 0 });
    statusReq.flush({ ...openIncident, status: 'INVESTIGATING', version: 1 });
    fixture.detectChanges();

    const assignee = fixture.nativeElement.querySelector('#assigneeId') as HTMLSelectElement;
    assignee.value = '2';
    assignee.dispatchEvent(new Event('change'));
    const team = fixture.nativeElement.querySelector('#teamId') as HTMLSelectElement;
    team.value = '1';
    team.dispatchEvent(new Event('change'));
    fixture.detectChanges();
    const assignmentForm = fixture.nativeElement.querySelector(
      '[aria-labelledby="assignment-title"] form',
    ) as HTMLFormElement;
    assignmentForm.dispatchEvent(new Event('submit'));

    const assignReq = http.expectOne('/api/incidents/10/assignment');
    expect(assignReq.request.body).toEqual({ assigneeId: 2, teamId: 1, version: 1 });
    assignReq.flush({
      ...openIncident,
      status: 'INVESTIGATING',
      version: 2,
      assignee: agent,
      team: { id: 1, name: 'Soporte' },
    });
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain('Alex');
    expect(fixture.nativeElement.textContent).toContain('Soporte');
  });

  it('muestra el rechazo de una transición inválida', async () => {
    auth.login({ email: agent.email, password: 'agent123' }).subscribe();
    http
      .expectOne('/api/auth/login')
      .flush({ token: 'jwt-token', tokenType: 'Bearer', user: agent });

    const fixture = TestBed.createComponent(IncidentDetail);
    fixture.detectChanges();
    http.expectOne('/api/incidents/10').flush(openIncident);
    http.expectOne('/api/teams').flush([]);
    http.expectOne('/api/users').flush([]);
    fixture.detectChanges();

    const advance = [...fixture.nativeElement.querySelectorAll('button')].find((button) =>
      (button as HTMLButtonElement).textContent?.includes('Pasar a En investigación'),
    ) as HTMLButtonElement;
    advance.click();
    http
      .expectOne('/api/incidents/10/status')
      .flush(
        { message: 'No se puede pasar de OPEN a RESOLVED' },
        { status: 400, statusText: 'Bad Request' },
      );
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain('No se puede pasar de OPEN a RESOLVED');
  });

  it('guarda la edición con la versión leída', async () => {
    auth.login({ email: requester.email, password: 'requester123' }).subscribe();
    http
      .expectOne('/api/auth/login')
      .flush({ token: 'jwt-token', tokenType: 'Bearer', user: requester });

    const fixture = TestBed.createComponent(IncidentDetail);
    fixture.detectChanges();
    http.expectOne('/api/incidents/10').flush(openIncident);
    http.expectOne('/api/teams').flush([]);
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();

    const title = fixture.nativeElement.querySelector('#edit-title-input') as HTMLInputElement;
    title.value = 'Título de Nora';
    title.dispatchEvent(new Event('input'));
    fixture.detectChanges();

    const editForm = fixture.nativeElement.querySelector(
      '[aria-labelledby="edit-title"] form',
    ) as HTMLFormElement;
    editForm.dispatchEvent(new Event('submit'));

    const req = http.expectOne('/api/incidents/10');
    expect(req.request.method).toBe('PATCH');
    expect(req.request.body).toEqual({
      title: 'Título de Nora',
      description: 'El login no responde',
      severity: 'HIGH',
      version: 0,
    });
    req.flush({ ...openIncident, title: 'Título de Nora', version: 1 });
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain('Título de Nora');
    expect(fixture.nativeElement.textContent).toContain('Incidente actualizado.');
  });

  it('ante un 409 muestra el incidente actual y no da por guardado el cambio local', async () => {
    auth.login({ email: requester.email, password: 'requester123' }).subscribe();
    http
      .expectOne('/api/auth/login')
      .flush({ token: 'jwt-token', tokenType: 'Bearer', user: requester });

    const fixture = TestBed.createComponent(IncidentDetail);
    fixture.detectChanges();
    http.expectOne('/api/incidents/10').flush(openIncident);
    http.expectOne('/api/teams').flush([]);
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();

    const title = fixture.nativeElement.querySelector('#edit-title-input') as HTMLInputElement;
    title.value = 'Título local';
    title.dispatchEvent(new Event('input'));
    fixture.detectChanges();
    (
      fixture.nativeElement.querySelector('[aria-labelledby="edit-title"] form') as HTMLFormElement
    ).dispatchEvent(new Event('submit'));

    http.expectOne('/api/incidents/10').flush(
      {
        message:
          'El incidente cambió desde la última lectura. Recarga los datos e inténtalo de nuevo.',
        current: { ...openIncident, title: 'Título de Alex', version: 1 },
      },
      { status: 409, statusText: 'Conflict' },
    );
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain(
      'El incidente cambió desde la última lectura. Se muestra el estado actual del servidor; revisa los datos e inténtalo de nuevo.',
    );
    expect(fixture.nativeElement.textContent).toContain('Título de Alex');
    expect(
      (fixture.nativeElement.querySelector('#edit-title-input') as HTMLInputElement).value,
    ).toBe('Título de Alex');
    expect(fixture.nativeElement.textContent).not.toContain('Incidente actualizado.');
  });

  it('tras un conflicto permite reintentar con la versión actual', async () => {
    auth.login({ email: requester.email, password: 'requester123' }).subscribe();
    http
      .expectOne('/api/auth/login')
      .flush({ token: 'jwt-token', tokenType: 'Bearer', user: requester });

    const fixture = TestBed.createComponent(IncidentDetail);
    fixture.detectChanges();
    http.expectOne('/api/incidents/10').flush(openIncident);
    http.expectOne('/api/teams').flush([]);
    fixture.detectChanges();

    (
      fixture.nativeElement.querySelector('[aria-labelledby="edit-title"] form') as HTMLFormElement
    ).dispatchEvent(new Event('submit'));
    http.expectOne('/api/incidents/10').flush(
      {
        message:
          'El incidente cambió desde la última lectura. Recarga los datos e inténtalo de nuevo.',
        current: { ...openIncident, title: 'Título de Alex', version: 1 },
      },
      { status: 409, statusText: 'Conflict' },
    );
    fixture.detectChanges();

    const title = fixture.nativeElement.querySelector('#edit-title-input') as HTMLInputElement;
    title.value = 'Segunda';
    title.dispatchEvent(new Event('input'));
    fixture.detectChanges();
    (
      fixture.nativeElement.querySelector('[aria-labelledby="edit-title"] form') as HTMLFormElement
    ).dispatchEvent(new Event('submit'));

    const retry = http.expectOne('/api/incidents/10');
    expect(retry.request.body.version).toBe(1);
    retry.flush({ ...openIncident, title: 'Segunda', version: 2 });
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain('Segunda');
    expect(fixture.nativeElement.textContent).toContain('Incidente actualizado.');
  });

  it('oculta la edición cuando el incidente está resuelto', async () => {
    const fixture = TestBed.createComponent(IncidentDetail);
    fixture.detectChanges();
    http.expectOne('/api/incidents/10').flush({ ...openIncident, status: 'RESOLVED', version: 2 });
    http.expectOne('/api/teams').flush([]);
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain(
      'Un incidente resuelto no admite edición de contenido.',
    );
    expect(fixture.nativeElement.querySelector('#edit-title-input')).toBeNull();
  });

  it('muestra un 403 si se intenta una acción sin permiso', async () => {
    auth.login({ email: agent.email, password: 'agent123' }).subscribe();
    http
      .expectOne('/api/auth/login')
      .flush({ token: 'jwt-token', tokenType: 'Bearer', user: agent });

    const fixture = TestBed.createComponent(IncidentDetail);
    fixture.detectChanges();
    http.expectOne('/api/incidents/10').flush(openIncident);
    http.expectOne('/api/teams').flush([]);
    http.expectOne('/api/users').flush([]);
    fixture.detectChanges();

    const advance = [...fixture.nativeElement.querySelectorAll('button')].find((button) =>
      (button as HTMLButtonElement).textContent?.includes('Pasar a En investigación'),
    ) as HTMLButtonElement;
    advance.click();
    http
      .expectOne('/api/incidents/10/status')
      .flush(
        { message: 'No tienes permiso para realizar esta operación' },
        { status: 403, statusText: 'Forbidden' },
      );
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain(
      'No tienes permiso para realizar esta operación',
    );
  });
});
