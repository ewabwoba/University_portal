import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { usePermission } from '@/features/identity';
import { Permissions } from '@/shared/domain/types/access';
import { describeAppError, type ErrorView } from '@/shared/presentation/content/describeAppError';
import { type Programme, useProgramme } from '../../../../programmes';
import type { EditContext } from '../../../application/dto/EditContext';
import type { CurriculumEntry } from '../../../domain/entities/CurriculumEntry';
import { groupEntries, isEditableVersion, selectableVersions, versionStatus } from '../../../domain/value-objects/curriculumRules';
import { describeCurriculumError } from '../../content/describeCurriculumError';
import { useCurriculum, useRemoveEntry } from '../../hooks/useCurriculum';

const PROGRAMME_PARAM = 'programme';

export type CurriculumModal =
  | { readonly mode: 'closed' }
  | { readonly mode: 'add' }
  | { readonly mode: 'edit'; readonly entry: CurriculumEntry }
  | { readonly mode: 'prerequisites'; readonly entry: CurriculumEntry }
  | { readonly mode: 'remove'; readonly entry: CurriculumEntry };

/** All state and behaviour for CurriculumPage. The programme lives in the URL (?programme=id). */
export function useCurriculumPage() {
  const canManage = usePermission(Permissions.CURRICULUM_MANAGE);
  const [params, setParams] = useSearchParams();
  const programmeId = params.get(PROGRAMME_PARAM);
  const [versionChoice, setVersionChoice] = useState<number | null>(null);
  const [modal, setModal] = useState<CurriculumModal>({ mode: 'closed' });

  const programmeQuery = useProgramme(programmeId);
  const programme: Programme | undefined = programmeQuery.data;
  const version = versionChoice ?? programme?.currentCurriculumVersion;
  const curriculumQuery = useCurriculum(programme?.id, version);
  const remove = useRemoveEntry();

  const entries = useMemo(() => curriculumQuery.data?.entries ?? [], [curriculumQuery.data]);
  const groups = useMemo(() => groupEntries(entries), [entries]);
  const editable = canManage && programme !== undefined && version !== undefined && isEditableVersion(version, programme.currentCurriculumVersion);
  const context: EditContext | null =
    programme && version !== undefined
      ? { programmeDurationYears: programme.durationYears, currentVersion: programme.currentCurriculumVersion, curriculumVersion: version }
      : null;

  const loadError = programmeQuery.error ?? curriculumQuery.error;
  const error: ErrorView | null = loadError ? describeAppError(loadError) : null;

  return {
    canManage,
    programme: programme ?? null,
    isLoadingProgramme: programmeId !== null && programmeQuery.isPending,
    version,
    versionOptions: programme ? selectableVersions(programme.currentCurriculumVersion).map((v) => ({ version: v, status: versionStatus(v, programme.currentCurriculumVersion) })) : [],
    status: programme && version !== undefined ? versionStatus(version, programme.currentCurriculumVersion) : null,
    entries,
    groups,
    totalCredits: entries.reduce((sum, e) => sum + e.creditPoints, 0),
    codeOf: (entryId: string): string | undefined => entries.find((e) => e.id === entryId)?.unitCode,
    isLoading: curriculumQuery.isPending && curriculumQuery.fetchStatus !== 'idle',
    error,
    editable,
    context,
    modal,
    removeError: remove.error ? describeCurriculumError(remove.error).message : undefined,
    isRemoving: remove.isPending,
    selectProgramme: (next: Programme | null) => {
      setVersionChoice(null);
      setParams(next ? { [PROGRAMME_PARAM]: next.id } : {});
    },
    changeVersion: (value: number) => setVersionChoice(value),
    openAdd: () => setModal({ mode: 'add' }),
    openEdit: (entry: CurriculumEntry) => setModal({ mode: 'edit', entry }),
    openPrerequisites: (entry: CurriculumEntry) => setModal({ mode: 'prerequisites', entry }),
    openRemove: (entry: CurriculumEntry) => { remove.reset(); setModal({ mode: 'remove', entry }); },
    closeModal: () => setModal({ mode: 'closed' }),
    confirmRemove: (entry: CurriculumEntry) => {
      if (!context) return;
      remove.mutate({ entryId: entry.id, context }, { onSuccess: () => setModal({ mode: 'closed' }) });
    },
  };
}
