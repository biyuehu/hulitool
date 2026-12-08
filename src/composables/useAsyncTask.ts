import { inject, ref } from 'vue'
import { tips } from '@/utils/browser'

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
      tips(`错误：${err}`)
      return null
    } finally {
      setLoading(false)
    }
  }
  return { loading, run }
}
