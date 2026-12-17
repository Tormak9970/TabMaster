import { findModuleExport, findVar } from '@decky/ui'
import { Unregisterer } from '@types'

interface SleepManager {
  RegisterForNotifyResumeFromSuspend: (cb: () => void) => Unregisterer
}

const isSleepManager = (modExport: any) => {
  if (modExport?.RegisterForNotifyResumeFromSuspend) return modExport
}

export const sleepManager = findVar(isSleepManager) as SleepManager | undefined
