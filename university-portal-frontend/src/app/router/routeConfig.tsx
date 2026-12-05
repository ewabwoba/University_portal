import type { ReactElement } from 'react';
import { CampusListPage, DepartmentListPage, FacultyListPage, ProgrammeListPage, UnitListPage, CurriculumPage } from '../../features/academic-structure';
import { AuditLogPage } from '../../features/audit';
import { CalendarPage } from '../../features/calendar';
import { DashboardPage } from '../../features/dashboard';
import { MyExamCardPage } from '../../features/examinations';
import { ClearancePage, FeeStructureListPage, InvoiceListPage, PaymentListPage } from '../../features/finance';
import { UserListPage } from '../../features/identity';
import { OfferingListPage } from '../../features/offerings';
import { PolicyListPage } from '../../features/policies';
import { MyRegistrationPage, RegistrationListPage } from '../../features/registration';
import { StudentListPage } from '../../features/students';
import { Permissions } from '../../shared/domain/types/access';
import { ROUTES } from '../../shared/presentation/routes';

export interface AppRouteDef {
  readonly path: string;
  readonly element: ReactElement;
  /** Required permission; omit for routes any signed-in user may open. */
  readonly permission?: string;
  /** Sidebar label; omit to keep the route out of the menu. */
  readonly navLabel?: string;
}

/** Signed-in routes. Each new feature page is one entry here. */
export const APP_ROUTES: readonly AppRouteDef[] = [
  { path: ROUTES.dashboard, element: <DashboardPage />, navLabel: 'Dashboard' },
  { path: ROUTES.campuses, element: <CampusListPage />, permission: Permissions.STRUCTURE_READ, navLabel: 'Campuses' },
  { path: ROUTES.faculties, element: <FacultyListPage />, permission: Permissions.STRUCTURE_READ, navLabel: 'Faculties' },
  { path: ROUTES.departments, element: <DepartmentListPage />, permission: Permissions.STRUCTURE_READ, navLabel: 'Departments' },
  { path: ROUTES.programmes, element: <ProgrammeListPage />, permission: Permissions.STRUCTURE_READ, navLabel: 'Programmes' },
  { path: ROUTES.units, element: <UnitListPage />, permission: Permissions.STRUCTURE_READ, navLabel: 'Units' },
  { path: ROUTES.curriculum, element: <CurriculumPage />, permission: Permissions.STRUCTURE_READ, navLabel: 'Curriculum' },
  { path: ROUTES.calendar, element: <CalendarPage />, permission: Permissions.STRUCTURE_READ, navLabel: 'Calendar' },
  { path: ROUTES.offerings, element: <OfferingListPage />, permission: Permissions.STRUCTURE_READ, navLabel: 'Offerings' },
  { path: ROUTES.policies, element: <PolicyListPage />, permission: Permissions.POLICY_READ, navLabel: 'Policies' },
  { path: ROUTES.audit, element: <AuditLogPage />, permission: Permissions.AUDIT_LOG_READ, navLabel: 'Audit log' },
  { path: ROUTES.students, element: <StudentListPage />, permission: Permissions.STUDENT_READ, navLabel: 'Students' },
  { path: ROUTES.users, element: <UserListPage />, permission: Permissions.USER_READ, navLabel: 'Users and roles' },
  { path: ROUTES.feeStructures, element: <FeeStructureListPage />, permission: Permissions.FEE_STRUCTURE_READ, navLabel: 'Fee structures' },
  { path: ROUTES.invoices, element: <InvoiceListPage />, permission: Permissions.INVOICE_READ, navLabel: 'Invoices' },
  { path: ROUTES.payments, element: <PaymentListPage />, permission: Permissions.PAYMENT_READ, navLabel: 'Payments' },
  { path: ROUTES.clearance, element: <ClearancePage />, permission: Permissions.CLEARANCE_READ, navLabel: 'Fee clearance' },
  { path: ROUTES.myRegistration, element: <MyRegistrationPage />, permission: Permissions.REGISTRATION_SELF, navLabel: 'My registration' },
  { path: ROUTES.registrations, element: <RegistrationListPage />, permission: Permissions.REGISTRATION_READ, navLabel: 'Registrations' },
  { path: ROUTES.myExamCard, element: <MyExamCardPage />, permission: Permissions.EXAM_CARD_SELF, navLabel: 'My exam card' },
];
