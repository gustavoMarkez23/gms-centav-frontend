import { useCallback, useEffect, useRef, useState } from 'react'

export interface UseInfiniteScrollOptions {
  hasMore: boolean
  isFetchingNextPage: boolean
  onLoadMore: () => void
  rootMargin?: string
}

/*
 * O sentinel só entra no DOM depois que o carregamento inicial termina
 * (`!isLoading && ...` no componente). Um `useRef` comum não avisaria o efeito
 * quando isso acontece — refs não disparam re-execução de efeito, só mudança de
 * valor nas deps dispara. Por isso o ref aqui é um callback ref apoiado em
 * `useState`: cada montagem/desmontagem do nó vira uma mudança de estado real,
 * garantindo que o observer seja criado assim que o elemento existir.
 */
export function useInfiniteScroll<T extends HTMLElement>({
  hasMore,
  isFetchingNextPage,
  onLoadMore,
  rootMargin = '200px',
}: UseInfiniteScrollOptions) {
  const [node, setNode] = useState<T | null>(null)
  const onLoadMoreRef = useRef(onLoadMore)

  useEffect(() => {
    onLoadMoreRef.current = onLoadMore
  }, [onLoadMore])

  const sentinelRef = useCallback((element: T | null) => {
    setNode(element)
  }, [])

  useEffect(() => {
    if (!node || !hasMore || isFetchingNextPage) return

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          onLoadMoreRef.current()
        }
      },
      { rootMargin },
    )

    observer.observe(node)

    return () => {
      observer.disconnect()
    }
  }, [node, hasMore, isFetchingNextPage, rootMargin])

  return sentinelRef
}
