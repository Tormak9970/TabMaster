import { createContext, ReactNode, useContext, useEffect, useState } from 'react'
import { LocalCollectionDict, TagOverrideDict } from '@types'
import { SettingsManager } from './SettingsManager'

interface SettingsContextProviderProps {
    children: ReactNode
}

interface SettingsManagerData {
    tagOverrides: TagOverrideDict
    setTagOverrides: (overrides: TagOverrideDict) => Promise<void | Error>
    localCollections: LocalCollectionDict
    setLocalCollections: (localCollections: LocalCollectionDict) => Promise<void | Error>
}
interface SettingsContextType extends SettingsManagerData {}

const SettingsContext = createContext<SettingsContextType>(null as any)
export const useSettingsContext = () => useContext(SettingsContext)

function getPublicState(): SettingsManagerData {
    return {
        tagOverrides: SettingsManager.getTagOverrides(),
        setTagOverrides: overrides => SettingsManager.setTagOverrides(overrides),
        localCollections: SettingsManager.getLocalCollections(),
        setLocalCollections: localCollections => SettingsManager.setLocalCollections(localCollections),
    }
}

export const SettingsContextProvider = ({ children }: SettingsContextProviderProps) => {
    const [publicState, setPublicState] = useState<SettingsManagerData>(getPublicState())

    useEffect(() => {
        function onUpdate() {
            setPublicState(getPublicState())
        }

        SettingsManager.eventBus.addEventListener('stateUpdate', onUpdate)

        return () => {
            SettingsManager.eventBus.removeEventListener('stateUpdate', onUpdate)
        }
    }, [])

    return (
        <SettingsContext.Provider
            value={{
                ...publicState,
            }}
        >
            {children}
        </SettingsContext.Provider>
    )
}
