export type Role = 'REQUESTER' | 'AGENT' | 'ADMIN';

export type Severity = 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';

export type IncidentStatus = 'OPEN' | 'INVESTIGATING' | 'RESOLVED';

export interface User {
  id: number;
  email: string;
  displayName: string;
  role: Role;
}

export interface Team {
  id: number;
  name: string;
}

export interface UserDetail extends User {
  team: Team | null;
}

export interface Incident {
  id: number;
  title: string;
  description: string;
  severity: Severity;
  status: IncidentStatus;
  reporter: User;
  assignee: User | null;
  team: Team | null;
  createdAt: string;
  updatedAt: string;
  version: number;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface LoginResponse {
  token: string;
  tokenType: string;
  user: User;
}

export interface CreateIncidentRequest {
  title: string;
  description: string;
  severity: Severity;
}

export interface UpdateIncidentStatusRequest {
  status: IncidentStatus;
  version: number;
}

export interface AssignIncidentRequest {
  assigneeId: number | null;
  teamId: number | null;
  version: number;
}

export interface UpdateIncidentRequest {
  title: string;
  description: string;
  severity: Severity;
  version: number;
}

export interface ApiErrorBody {
  timestamp?: string;
  status?: number;
  error?: string;
  message?: string;
  path?: string;
}

export interface ConflictResponse extends ApiErrorBody {
  current?: Incident;
}

export const SEVERITIES: readonly Severity[] = ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'];

export const SEVERITY_LABELS: Record<Severity, string> = {
  LOW: 'Baja',
  MEDIUM: 'Media',
  HIGH: 'Alta',
  CRITICAL: 'Crítica',
};

export const STATUS_LABELS: Record<IncidentStatus, string> = {
  OPEN: 'Abierto',
  INVESTIGATING: 'En investigación',
  RESOLVED: 'Resuelto',
};

export const ROLE_LABELS: Record<Role, string> = {
  REQUESTER: 'Solicitante',
  AGENT: 'Agente',
  ADMIN: 'Administrador',
};
