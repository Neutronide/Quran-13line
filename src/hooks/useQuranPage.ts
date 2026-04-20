import { useQuery, useQueryClient } from '@tanstack/react-query'
import { fetchPage } from '../api/quran'
import { useSettingsStore } from '../stores/settingsStore'
import { useEffect } from 'react'

export function useQuranPage(pageNumber: number) {
  const translationId = useSettingsStore((s) => s.settings.selectedTranslation)
  const queryClient = useQueryClient()

  // Prefetch adjacent pages
  useEffect(() => {
    const prefetch = (p: number) => {
      if (p >= 1 && p <= 604) {
        queryClient.prefetchQuery({
          queryKey: ['page', p, translationId],
          queryFn: () => fetchPage(p, translationId),
          staleTime: 1000 * 60 * 60,
        })
      }
    }
    prefetch(pageNumber - 1)
    prefetch(pageNumber + 1)
    prefetch(pageNumber + 2)
  }, [pageNumber, translationId, queryClient])

  return useQuery({
    queryKey: ['page', pageNumber, translationId],
    queryFn: () => fetchPage(pageNumber, translationId),
    staleTime: 1000 * 60 * 60,
    gcTime: 1000 * 60 * 60 * 24,
    retry: 2,
  })
}
