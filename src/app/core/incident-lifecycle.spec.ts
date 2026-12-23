import { nextStatus } from './incident-lifecycle';

describe('nextStatus', () => {
  it('solo permite OPEN → INVESTIGATING → RESOLVED', () => {
    expect(nextStatus('OPEN')).toBe('INVESTIGATING');
    expect(nextStatus('INVESTIGATING')).toBe('RESOLVED');
    expect(nextStatus('RESOLVED')).toBeNull();
  });
});
