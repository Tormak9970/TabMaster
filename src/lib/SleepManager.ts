import { findModuleExport, findVar } from '@decky/ui'
import { Unregisterer } from '@types'

interface SleepManager {
    RegisterForNotifyResumeFromSuspend: (cb: () => void) => Unregisterer
}

const isSleepManager = (modExport: any) => {
    if (modExport?.RegisterForNotifyResumeFromSuspend) return modExport
}

// Decky Loader versions older than the one bundling @decky/ui 5 don't provide findVar.
export const sleepManager = (
    typeof findVar === 'function' ? findVar(isSleepManager) : findModuleExport(isSleepManager)
) as SleepManager | undefined
