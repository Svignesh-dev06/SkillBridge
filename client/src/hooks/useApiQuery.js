import {useEffect, useMemo, useState} from 'react'
import {api, getApiErrorMessage} from '../lib/api'

export function useApiQuery(path, params = {}, enabled = true) {
  const serializedParams = JSON.stringify(params)
  const stableParams = useMemo(() => JSON.parse(serializedParams), [serializedParams])
  const [reloadCount, setReloadCount] = useState(0)
  const [result, setResult] = useState(null)
  const requestKey = JSON.stringify([path, serializedParams, reloadCount])

  useEffect(() => {
    if (!enabled) return undefined

    const controller = new AbortController()
    api.get(path, {params: stableParams, signal: controller.signal})
      .then((response) => setResult({
        key: requestKey,
        data: {...response.data.data, pagination: response.data.pagination},
        error: '',
      }))
      .catch((requestError) => {
        if (requestError.name !== 'CanceledError') {
          setResult({key: requestKey, data: null, error: getApiErrorMessage(requestError)})
        }
      })
    return () => controller.abort()
  }, [enabled, path, requestKey, stableParams])

  const retry = () => setReloadCount((count) => count + 1)
  const isCurrentResult = result?.key === requestKey
  return {
    data: enabled && isCurrentResult ? result.data : null,
    loading: enabled && !isCurrentResult,
    error: enabled && isCurrentResult ? result.error : '',
    retry,
  }
}
