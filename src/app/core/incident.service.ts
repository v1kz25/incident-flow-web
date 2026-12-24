import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { API_BASE_URL } from './api';
import {
  AssignIncidentRequest,
  CreateIncidentRequest,
  Incident,
  UpdateIncidentRequest,
  UpdateIncidentStatusRequest,
} from './models';

@Injectable({ providedIn: 'root' })
export class IncidentService {
  private readonly http = inject(HttpClient);

  list(): Observable<Incident[]> {
    return this.http.get<Incident[]>(`${API_BASE_URL}/incidents`);
  }

  getById(id: number): Observable<Incident> {
    return this.http.get<Incident>(`${API_BASE_URL}/incidents/${id}`);
  }

  create(request: CreateIncidentRequest): Observable<Incident> {
    return this.http.post<Incident>(`${API_BASE_URL}/incidents`, request);
  }

  updateStatus(id: number, request: UpdateIncidentStatusRequest): Observable<Incident> {
    return this.http.patch<Incident>(`${API_BASE_URL}/incidents/${id}/status`, request);
  }

  assign(id: number, request: AssignIncidentRequest): Observable<Incident> {
    return this.http.patch<Incident>(`${API_BASE_URL}/incidents/${id}/assignment`, request);
  }

  update(id: number, request: UpdateIncidentRequest): Observable<Incident> {
    return this.http.patch<Incident>(`${API_BASE_URL}/incidents/${id}`, request);
  }
}
