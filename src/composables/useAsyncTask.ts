import { inject, ref } from 'vue'
import { reportError } from '@/utils/errorHandler'

export const useAsyncTask = () => {
  const setProgress = inject<((v: boolean) => void) | null>('setProgress', null)
  const loading = ref(false)
  const setLoading = (val: boolean): void => {
    loading.value = val
    if (setProgress) setProgress(val)
  }
  const run = async <T>(task: () => Promise<T>): Promise<T | null> => {
    setLoading(true)
    try {
      return await task()
    } catch (err) {
      reportError('AsyncTask', err)
      return null
    } finally {
      setLoading(false)
    }
  }
  return { loading, run }
}
