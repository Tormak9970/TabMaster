import {
    afterPatch,
    findInReactTree,
    findSP,
    gamepadTabbedPageClasses,
    Patch,
    replacePatch,
    showContextMenu,
    wrapReactType,
} from '@decky/ui'
import { RoutePatch } from '@decky/api'
import { ReactElement, useEffect, useState } from 'react'
import { TabMasterManager, CustomTabContainer } from '@state'
import { LogController, MicroSDeckInterop } from '@lib'
import { LibraryMenu } from '../components/context-menus/LibraryMenu'
import { addPatch, flattenDefaultTab } from '@utils'
import type { SteamTab, TabAppGridComponent, TabContext as TabContextType } from '@types'

let TabAppGridComponentDef: TabAppGridComponent | undefined

/**
 * Patches the Steam library to allow the plugin to change the tabs.
 * @param tabMasterManager The plugin's core state manager.
 * @returns A routepatch for the library.
 */
export const patchLibrary = (tabMasterManager: TabMasterManager): RoutePatch => {
    return addPatch('/library', (props: { path: string; children: ReactElement }) => {
        afterPatch(props.children, 'type', (_: Record<string, unknown>[], ret1: ReactElement) => {
            if (!ret1?.type) {
                LogController.raiseError('Failed to find outer library element to patch')
                return ret1
            }
            const [refresh, setRefresh] = useState(false)

            let innerPatch: Patch
            let memoCache: any

            useEffect(() => {
                tabMasterManager.registerRerenderLibraryHandler(() => setRefresh(!refresh))
                return innerPatch.unpatch()
            })

            useEffect(preventLibraryPageHorizontalScroll, [])

            const isMicroSDeckInstalled = MicroSDeckInterop.isInstallOk(true)

            //* This patch always runs twice
            afterPatch(ret1, 'type', (_: Record<string, unknown>[], ret2: ReactElement) => {
                if (!ret2?.type) {
                    LogController.raiseError('Failed to find inner library element to patch')
                    return ret2
                }
                if (memoCache) {
                    ret2.type = memoCache
                } else {
                    // @ts-ignore
                    const origMemoComponent = ret2.type.type
                    // @ts-ignore
                    wrapReactType(ret2)

                    //* This runs once for every outer run
                    innerPatch = replacePatch(ret2.type, 'type', args => {
                        const hooks =
                            (window.SP_REACT as any)?.__SECRET_INTERNALS_DO_NOT_USE_OR_YOU_WILL_BE_FIRED
                                ?.ReactCurrentDispatcher?.current ||
                            Object.values(
                                (window.SP_REACT as any)
                                    ?.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE
                            ).find((p: any) => p?.useEffect)
                        const realUseMemo = hooks.useMemo

                        //* deps contains useful variables from within the orignal component that we otherwise wouldn't be able to get
                        const fakeUseMemo = (fn: () => any, deps: any[]) => {
                            return realUseMemo(() => {
                                const original = fn()

                                const isNested = Array.isArray(original) && Array.isArray(original[0])
                                const tabs: SteamTab[] = isNested ? original[0] : original

                                if (!Array.isArray(tabs)) {
                                    LogController.raiseError('No array returned when trying to retrieve default tabs')
                                    return original
                                }

                                const [eSortBy, setSortBy, showSortingContextMenu] = deps
                                const sortingProps = { eSortBy, setSortBy, showSortingContextMenu }
                                const collectionsAppFilterGamepad = deps.find(
                                    (dep: any) => typeof dep?.Matches === 'function'
                                )

                                if (collectionsAppFilterGamepad === undefined) {
                                    LogController.raiseError(`Couldn't find collection filter function to copy from`)
                                    return original
                                }

                                let tabTemplate = tabs.find((tab: SteamTab) => tab?.id === 'AllGames')
                                if (tabTemplate === undefined) {
                                    LogController.raiseError(`Couldn't find default tab "AllGames" to copy from`)
                                    return original
                                }

                                const TabAppGrid =
                                    TabAppGridComponentDef ??
                                    findInReactTree(
                                        tabTemplate.content,
                                        elt => elt.type && elt.type.toString?.().includes('Library_FilteredByHeader')
                                    )?.type
                                if (TabAppGrid === undefined) {
                                    LogController.raiseError(`Couldn't find Tab component`)
                                    return original
                                } else {
                                    if (!TabAppGridComponentDef) TabAppGridComponentDef = TabAppGrid
                                }

                                const TabContext: TabContextType | undefined = (tabTemplate.content.type as any)
                                    ._context

                                let patchedTabs: SteamTab[]

                                if (tabMasterManager.hasSettingsLoaded) {
                                    let tablist = tabMasterManager.getTabs().visibleTabsList
                                    patchedTabs = tablist.flatMap(tabContainer => {
                                        if (tabContainer.filters) {
                                            const footer = {
                                                ...(tabTemplate.footer ?? {}),
                                                onMenuButton: getShowMenu(tabContainer.id, tabMasterManager),
                                                onMenuActionDescription: 'Tab Master',
                                            }
                                            return (
                                                (tabContainer as CustomTabContainer).getActualTab(
                                                    TabAppGrid,
                                                    TabContext,
                                                    sortingProps,
                                                    footer,
                                                    collectionsAppFilterGamepad,
                                                    isMicroSDeckInstalled
                                                ) || []
                                            )
                                        } else {
                                            const defaultTab = tabs.find(actualTab => {
                                                if (actualTab.id === tabContainer.id) {
                                                    if (!actualTab.footer) actualTab.footer = {}
                                                    actualTab.footer.onMenuActionDescription = 'Tab Master'
                                                    actualTab.footer.onMenuButton = getShowMenu(
                                                        tabContainer.id,
                                                        tabMasterManager
                                                    )
                                                    return true
                                                }
                                                return false
                                            })
                                            if (defaultTab && tabContainer.flattenGroups) {
                                                flattenDefaultTab(defaultTab, TabAppGrid)
                                            }
                                            return defaultTab ?? []
                                        }
                                    })
                                } else {
                                    patchedTabs = tabs
                                }

                                return isNested ? [patchedTabs, original[1]] : patchedTabs
                            }, deps)
                        }

                        hooks.useMemo = fakeUseMemo
                        const res = origMemoComponent(...args)
                        hooks.useMemo = realUseMemo

                        return res
                    })

                    memoCache = ret2.type
                }

                return ret2
            })

            return ret1
        })

        return props
    })
}

/**
 * Keeps the library page from scrolling sideways when switching tabs.
 * The incoming tab slides in from the right and its focused app is focused before the slide ends.
 * If that app is off screen, focusing it scrolls the page, which hides the left side of the page until the tab changes again.
 * @returns A function that removes the listener.
 */
function preventLibraryPageHorizontalScroll() {
    const spDocument = findSP().document
    const resetScroll = (event: Event) => {
        const target = event.target
        if (!(target instanceof spDocument.defaultView!.HTMLElement) || target.scrollLeft === 0) return
        if (target.querySelector(`.${gamepadTabbedPageClasses.TabHeaderRowWrapper}`)) target.scrollLeft = 0
    }

    spDocument.addEventListener('scroll', resetScroll, true)
    return () => spDocument.removeEventListener('scroll', resetScroll, true)
}

/**
 * Get's the fn to show library menu for each tab.
 * @param id Tab container id.
 * @param tabMasterManager TabMasterManager instance.
 */
function getShowMenu(id: string, tabMasterManager: TabMasterManager) {
    return () => {
        let menu: { Hide: () => void }
        const menuElement = (
            <LibraryMenu selectedTabId={id} tabMasterManager={tabMasterManager} closeMenu={() => menu.Hide()} />
        )
        //@ts-ignore
        menu = showContextMenu(menuElement)
    }
}
