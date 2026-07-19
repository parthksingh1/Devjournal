/**
 * features/problems/hooks.js — React Query hooks for problem endpoints.
 *
 * WHY REACT QUERY:
 *   Handles caching, refetching, loading/error states, and cache invalidation
 *   in ~5 lines instead of 30 lines of `useState` + `useEffect`. It also gives
 *   the app a coherent story about "server state" vs "UI state".
 *
 * PATTERN:
 *   - `useXxx` for reads (queries).
 *   - `useCreateXxx / useUpdateXxx / useDeleteXxx` for writes (mutations).
 *   - After a mutation succeeds, invalidate the relevant list query so the
 *     UI reflects the change without a manual refetch.
 */

import { useQuery, useMutation, useQueryClient, keepPreviousData } from '@tanstack/react-query';
import { toast } from 'sonner';
import { problemsApi } from '../../api/problems';

// Every query key includes 'problems' so we can invalidate the whole feature
// at once with queryClient.invalidateQueries({ queryKey: ['problems'] }).
const keys = {
  all: ['problems'],
  list: (params) => ['problems', 'list', params],
  detail: (id) => ['problems', 'detail', id],
};

export function useProblems(params) {
  return useQuery({
    queryKey: keys.list(params),
    queryFn: () => problemsApi.list(params),
    placeholderData: keepPreviousData, // smoother pagination
  });
}

export function useProblem(id) {
  return useQuery({
    queryKey: keys.detail(id),
    queryFn: () => problemsApi.get(id),
    enabled: !!id,
  });
}

export function useCreateProblem() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: problemsApi.create,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: keys.all });
      qc.invalidateQueries({ queryKey: ['stats'] });
      toast.success('Problem added');
    },
    onError: (err) => toast.error(err.message),
  });
}

export function useUpdateProblem() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }) => problemsApi.update(id, data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: keys.all });
      qc.invalidateQueries({ queryKey: ['stats'] });
      toast.success('Saved');
    },
    onError: (err) => toast.error(err.message),
  });
}

export function useDeleteProblem() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id) => problemsApi.remove(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: keys.all });
      qc.invalidateQueries({ queryKey: ['stats'] });
      toast.success('Deleted');
    },
    onError: (err) => toast.error(err.message),
  });
}
