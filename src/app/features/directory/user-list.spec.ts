import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { UserList } from './user-list';

describe('UserList', () => {
  let http: HttpTestingController;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [UserList],
      providers: [provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    http.verify();
  });

  it('muestra usuarios y su equipo', async () => {
    const fixture = TestBed.createComponent(UserList);
    fixture.detectChanges();
    http.expectOne('/api/users').flush([
      {
        id: 2,
        email: 'alex@incidentflow.local',
        displayName: 'Alex',
        role: 'AGENT',
        team: { id: 1, name: 'Soporte' },
      },
    ]);
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain('Alex');
    expect(fixture.nativeElement.textContent).toContain('Soporte');
  });

  it('muestra el 403 si un requester consulta el directorio', async () => {
    const fixture = TestBed.createComponent(UserList);
    fixture.detectChanges();
    http
      .expectOne('/api/users')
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
