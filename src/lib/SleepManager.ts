import { findModuleExport, findVar } from '@decky/ui'
import { Unregisterer } from '@types'

interface SleepManager {
    RegisterForNotifyResumeFromSuspend: (cb: () => void) => Unregisterer
}

const isSleepManager = (modExport: any) => {
    if (modExport?.RegisterForNotifyResumeFromSuspend) return modExport
}

// TODO: Remove this once latest beta (Nov 2026) hits stable
//       Older Decky Loader versions don't provide findVar.
export const sleepManager = (
    typeof findVar === 'function' ? findVar(isSleepManager) : findModuleExport(isSleepManager)
) as SleepManager | undefined
