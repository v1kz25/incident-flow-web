import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { TeamList } from './team-list';

describe('TeamList', () => {
  let http: HttpTestingController;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TeamList],
      providers: [provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    http.verify();
  });

  it('muestra los equipos de la API', async () => {
    const fixture = TestBed.createComponent(TeamList);
    fixture.detectChanges();
    http.expectOne('/api/teams').flush([
      { id: 1, name: 'Soporte' },
      { id: 2, name: 'Plataforma' },
    ]);
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain('Soporte');
    expect(fixture.nativeElement.textContent).toContain('Plataforma');
  });
});
