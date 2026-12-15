import { LocalCollectionDict, TagOverrideDict } from '@types'
import { v4 as uuidv4 } from 'uuid'
import { PythonInterop } from '../../lib/controllers/PythonInterop'
import { LogController } from '../../lib/controllers/LogController'

type TagOverrideReaction = (tagOverrides: TagOverrideDict) => void
type LocalCollectionReaction = (localCollections: LocalCollectionDict) => void

/**
 * Class that handles TabMaster's Settings state.
 */
export class SettingsManager {
    private static userTagOverrides: TagOverrideDict = {}
    private static userLocalCollections: LocalCollectionDict = {}

    private static onTagOverrideChangeReaction: TagOverrideReaction = (_tagOverrides: TagOverrideDict) => {}
    private static onLocalCollectionChangeReaction: LocalCollectionReaction = (
        _localCollections: LocalCollectionDict
    ) => {}

    public static eventBus = new EventTarget()

    static async loadSettings() {
        const tagOverrideRes = await PythonInterop.getTagOverrides()

        if (tagOverrideRes instanceof Error) {
            LogController.raiseError(`Error loading tag overrides \n ${tagOverrideRes.message}`)
        } else {
            SettingsManager.userTagOverrides = tagOverrideRes ?? {}
            SettingsManager.eventBus.dispatchEvent(new Event('stateUpdate'))
        }

        const localCollectionsRes = await PythonInterop.getLocalCollections()

        if (localCollectionsRes instanceof Error) {
            LogController.raiseError(`Error loading local collections \n ${localCollectionsRes.message}`)
        } else {
            SettingsManager.userLocalCollections = localCollectionsRes ?? {}
            SettingsManager.eventBus.dispatchEvent(new Event('stateUpdate'))
        }
    }

    /**
     * Gets the user's tag overrides.
     * @returns The user's tag overrides.
     */
    static getTagOverrides(): TagOverrideDict {
        return SettingsManager.userTagOverrides
    }

    /**
     * Saves the user's tag override settings.
     * @param overrides The new tag overrides.
     */
    static async setTagOverrides(overrides: TagOverrideDict) {
        const res = await PythonInterop.setTagOverrides(overrides)

        if (res instanceof Error) {
            LogController.raiseError(`Error saving tag overrides \n ${res.message}`)
        } else {
            SettingsManager.userTagOverrides = overrides
            SettingsManager.onTagOverrideChangeReaction(overrides)
            SettingsManager.eventBus.dispatchEvent(new Event('stateUpdate'))
        }
    }

    /**
     * Set the reaction to call whenever the tagOverrides change
     * @param reaction The reaction to use.
     */
    static async setTagOverrideReaction(reaction: TagOverrideReaction) {
        this.onTagOverrideChangeReaction = reaction
    }

    /**
     * Gets the user's local collections.
     * @returns The user's local collections.
     */
    static getLocalCollections(): LocalCollectionDict {
        return SettingsManager.userLocalCollections
    }

    /**
     * Saves the user's local collections.
     * @param localCollections The new local collections.
     */
    static async setLocalCollections(localCollections: LocalCollectionDict) {
        const res = await PythonInterop.setLocalCollections(localCollections)

        if (res instanceof Error) {
            LogController.raiseError(`Error saving local collections \n ${res.message}`)
        } else {
            SettingsManager.userLocalCollections = localCollections
            SettingsManager.onLocalCollectionChangeReaction(localCollections)
            SettingsManager.eventBus.dispatchEvent(new Event('stateUpdate'))
        }
    }

    /**
     * Creates a new local collection.
     * @param name The name of the local collection.
     * @param appid An optional app to add to the new local collection.
     */
    static async createLocalCollection(name: string, appid?: number) {
        await SettingsManager.setLocalCollections({
            ...SettingsManager.userLocalCollections,
            [uuidv4()]: { name, apps: appid === undefined ? [] : [appid] },
        })
    }

    /**
     * Renames a local collection.
     * @param id The id of the local collection.
     * @param name The new name of the local collection.
     */
    static async renameLocalCollection(id: string, name: string) {
        const localCollection = SettingsManager.userLocalCollections[id]
        if (!localCollection) return

        await SettingsManager.setLocalCollections({
            ...SettingsManager.userLocalCollections,
            [id]: { ...localCollection, name },
        })
    }

    /**
     * Deletes a local collection.
     * @param id The id of the local collection.
     */
    static async deleteLocalCollection(id: string) {
        const { [id]: _deleted, ...remaining } = SettingsManager.userLocalCollections
        await SettingsManager.setLocalCollections(remaining)
    }

    /**
     * Adds an app to a local collection, or removes it if it's already in it.
     * @param id The id of the local collection.
     * @param appid The id of the app.
     */
    static async toggleAppInLocalCollection(id: string, appid: number) {
        const localCollection = SettingsManager.userLocalCollections[id]
        if (!localCollection) return

        const apps = localCollection.apps.includes(appid)
            ? localCollection.apps.filter(app => app !== appid)
            : [...localCollection.apps, appid]

        await SettingsManager.setLocalCollections({
            ...SettingsManager.userLocalCollections,
            [id]: { ...localCollection, apps },
        })
    }

    /**
     * Set the reaction to call whenever the local collections change
     * @param reaction The reaction to use.
     */
    static async setLocalCollectionReaction(reaction: LocalCollectionReaction) {
        this.onLocalCollectionChangeReaction = reaction
    }
}
