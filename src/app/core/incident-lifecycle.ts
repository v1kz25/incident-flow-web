import { IncidentStatus } from './models';

export function nextStatus(current: IncidentStatus): IncidentStatus | null {
  switch (current) {
    case 'OPEN':
      return 'INVESTIGATING';
    case 'INVESTIGATING':
      return 'RESOLVED';
    case 'RESOLVED':
      return null;
  }
}

export function canAssignUsers(role: string | undefined): boolean {
  return role === 'AGENT' || role === 'ADMIN';
}
