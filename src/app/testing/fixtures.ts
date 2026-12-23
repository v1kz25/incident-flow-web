import { Incident, User } from '../core/models';

export const requester: User = {
  id: 1,
  email: 'nora@incidentflow.local',
  displayName: 'Nora',
  role: 'REQUESTER',
};

export const agent: User = {
  id: 2,
  email: 'alex@incidentflow.local',
  displayName: 'Alex',
  role: 'AGENT',
};

export const openIncident: Incident = {
  id: 10,
  title: 'Caída del portal',
  description: 'El login no responde',
  severity: 'HIGH',
  status: 'OPEN',
  reporter: requester,
  assignee: null,
  team: null,
  createdAt: '2026-12-01T10:00:00Z',
  updatedAt: '2026-12-01T10:00:00Z',
  version: 0,
};
