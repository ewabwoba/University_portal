import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { registrationContainer } from '../../registration.container';
import type { RegistrationCategory, RegistrationOption } from '../../domain/entities/Registration';
import type { RegistrationFilters } from '../../domain/repositories/RegistrationRepository';

export const registrationKeys = {
  all: ['registrations'] as const,
  mine: ['registrations', 'mine'] as const,
  options: (category: RegistrationCategory) => ['registrations', 'options', category] as const,
  list: (filters: RegistrationFilters) => ['registrations', 'list', filters] as const,
};

export function useMyRegistrations() {
  return useQuery({ queryKey: registrationKeys.mine, queryFn: () => registrationContainer.listMine.execute() });
}

/** Options are time-sensitive (windows, capacity), so they are always refetched when shown. */
export function useRegistrationOptions(category: RegistrationCategory) {
  return useQuery({
    queryKey: registrationKeys.options(category),
    queryFn: () => registrationContainer.listOptions.execute(category),
    staleTime: 0,
  });
}

/** Registering changes both the student's list and what is still available. */
export function useRegisterForUnit() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (option: RegistrationOption) => registrationContainer.register.execute(option),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: registrationKeys.all }),
  });
}

export function useRegistrationList(filters: RegistrationFilters) {
  return useQuery({
    queryKey: registrationKeys.list(filters),
    queryFn: () => registrationContainer.list.execute(filters),
    placeholderData: (previous) => previous,
  });
}
