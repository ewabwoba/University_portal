/**
 * Role and permission names issued by the backend (see backend
 * identity/contracts and academic|policy|audit contracts). The UI guards on
 * permissions, never on role names. Add new entries only when the backend adds them.
 */
export const SystemRoles = {
  SUPER_ADMIN: 'SUPER_ADMIN',
  REGISTRAR: 'REGISTRAR',
  FINANCE_ADMIN: 'FINANCE_ADMIN',
  FINANCE_OFFICER: 'FINANCE_OFFICER',
  HOD: 'HOD',
  LECTURER: 'LECTURER',
  STUDENT: 'STUDENT',
} as const;
export type SystemRole = (typeof SystemRoles)[keyof typeof SystemRoles];

export const Permissions = {
  USER_CREATE: 'identity:user:create',
  USER_READ: 'identity:user:read',
  USER_ASSIGN_ROLES: 'identity:user:assign-roles',
  USER_CHANGE_STATUS: 'identity:user:change-status',
  ROLE_READ: 'identity:role:read',
  ROLE_MANAGE: 'identity:role:manage',
  STRUCTURE_READ: 'academic:structure:read',
  STRUCTURE_MANAGE: 'academic:structure:manage',
  CURRICULUM_MANAGE: 'academic:curriculum:manage',
  CALENDAR_MANAGE: 'academic:calendar:manage',
  OFFERING_MANAGE: 'academic:offering:manage',
  POLICY_READ: 'policy:policy:read',
  POLICY_DRAFT: 'policy:policy:draft',
  POLICY_APPROVE: 'policy:policy:approve',
  AUDIT_LOG_READ: 'audit:log:read',
  /** ASSUMED names (Phase 2): confirm against the backend student contract. */
  STUDENT_READ: 'academic:student:read',
  STUDENT_MANAGE: 'academic:student:manage',
  /** ASSUMED names (Phase 3): confirm against the backend finance contract. */
  FEE_STRUCTURE_READ: 'finance:fee-structure:read',
  FEE_STRUCTURE_MANAGE: 'finance:fee-structure:manage',
  INVOICE_READ: 'finance:invoice:read',
  PAYMENT_READ: 'finance:payment:read',
  PAYMENT_RECORD: 'finance:payment:record',
  PAYMENT_ALLOCATE: 'finance:payment:allocate',
  CLEARANCE_READ: 'finance:clearance:read',
  /** ASSUMED names (Phase 4): confirm against the backend registration and examination contracts. */
  REGISTRATION_SELF: 'registration:self:manage',
  REGISTRATION_READ: 'registration:record:read',
  EXAM_CARD_SELF: 'examination:card:self',
} as const;
export type Permission = (typeof Permissions)[keyof typeof Permissions];
