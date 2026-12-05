import { describe, expect, it } from 'vitest';
import { computeAuditChanges } from '@/features/audit/domain/value-objects/auditDiff';

describe('computeAuditChanges', () => {
  it('returns only changed fields, sorted by name', () => {
    const changes = computeAuditChanges({ name: 'A', status: 'DRAFT', same: 1 }, { name: 'A', status: 'ACTIVE', same: 1, extra: true });
    expect(changes).toEqual([
      { field: 'extra', before: undefined, after: true },
      { field: 'status', before: 'DRAFT', after: 'ACTIVE' },
    ]);
  });
  it('treats a missing snapshot as empty (creation and deletion events)', () => {
    expect(computeAuditChanges(null, { a: 1 })).toEqual([{ field: 'a', before: undefined, after: 1 }]);
    expect(computeAuditChanges({ a: 1 }, null)).toEqual([{ field: 'a', before: 1, after: undefined }]);
    expect(computeAuditChanges(null, null)).toEqual([]);
  });
  it('compares nested values by content, not identity', () => {
    expect(computeAuditChanges({ p: { x: 1 } }, { p: { x: 1 } })).toEqual([]);
    expect(computeAuditChanges({ p: { x: 1 } }, { p: { x: 2 } })).toHaveLength(1);
  });
});
