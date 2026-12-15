import { FilterType, LogicalMode, SteamPlatform, TabFilterSettings } from '@types'
import { IncludeCategories } from '@utils'

type TabPreset = {
    filters: TabFilterSettings<FilterType>[]
    filtersMode: LogicalMode
    categoriesToInclude: number //include categories bit field
}

const presetDefines = {
    collection: (collectionId: string, collectionName: string) => {
        let include = IncludeCategories.games
        if (collectionId === 'hidden')
            include |= IncludeCategories.music | IncludeCategories.software | IncludeCategories.hidden
        return {
            filters: [{ type: 'collection', inverted: false, params: { id: collectionId, name: collectionName } }],
            filtersMode: 'and',
            categoriesToInclude: include,
        }
    },

    'local collection': (localCollectionId: string, localCollectionName: string) => {
        return {
            filters: [
                {
                    type: 'local collection',
                    inverted: false,
                    params: { id: localCollectionId, name: localCollectionName },
                },
            ],
            filtersMode: 'and',
            categoriesToInclude: IncludeCategories.games,
        }
    },

    'all games': () => {
        return {
            filters: [
                { type: 'installed', inverted: false, params: { installed: true } },
                { type: 'installed', inverted: false, params: { installed: false } },
            ],
            filtersMode: 'or',
            categoriesToInclude: IncludeCategories.games,
        }
    },

    installation: (installed: boolean) => {
        return {
            filters: [{ type: 'installed', inverted: false, params: { installed: installed } }],
            filtersMode: 'and',
            categoriesToInclude: IncludeCategories.games,
        }
    },

    'deck compatibility': (compat: number) => {
        return {
            filters: [{ type: 'deck compatibility', inverted: false, params: { category: compat } }],
            filtersMode: 'and',
            categoriesToInclude: IncludeCategories.games,
        }
    },

    'steamos compatibility': (compat: number) => {
        return {
            filters: [{ type: 'steamos compatibility', inverted: false, params: { category: compat } }],
            filtersMode: 'and',
            categoriesToInclude: IncludeCategories.games,
        }
    },

    'machine compatibility': (compat: number) => {
        return {
            filters: [{ type: 'machine compatibility', inverted: false, params: { category: compat } }],
            filtersMode: 'and',
            categoriesToInclude: IncludeCategories.games,
        }
    },

    'frame compatibility': (compat: number) => {
        return {
            filters: [{ type: 'frame compatibility', inverted: false, params: { category: compat } }],
            filtersMode: 'and',
            categoriesToInclude: IncludeCategories.games,
        }
    },

    platform: (platform: SteamPlatform) => {
        return {
            filters: [{ type: 'platform', inverted: false, params: { platform: platform } }],
            filtersMode: 'and',
            categoriesToInclude: IncludeCategories.games,
        }
    },

    soundtracks: () => {
        return {
            filters: [
                { type: 'installed', inverted: false, params: { installed: true } },
                { type: 'installed', inverted: false, params: { installed: false } },
            ],
            filtersMode: 'or',
            categoriesToInclude: IncludeCategories.music,
        }
    },

    software: () => {
        return {
            filters: [
                { type: 'installed', inverted: false, params: { installed: true } },
                { type: 'installed', inverted: false, params: { installed: false } },
            ],
            filtersMode: 'or',
            categoriesToInclude: IncludeCategories.software,
        }
    },

    'micro sd card': (card?: string) => {
        return {
            filters: [{ type: 'sd card', inverted: false, params: { card: card } }],
            filtersMode: 'or',
            categoriesToInclude: IncludeCategories.games,
        }
    },
}

export type PresetName = keyof typeof presetDefines
export type PresetOptions<Name extends PresetName> = Parameters<(typeof presetDefines)[Name]>

export const presetKeys = Object.keys(presetDefines) as PresetName[]

export function getPreset<Name extends PresetName>(presetName: Name, ...presetOptions: PresetOptions<Name>) {
    return (presetDefines[presetName] as (...options: any[]) => TabPreset)(...presetOptions)
}
