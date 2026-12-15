import {
    afterPatch,
    Export,
    fakeRenderComponent,
    findInReactTree,
    findInTree,
    findModuleByExport,
    MenuGroup,
    MenuItem,
    Patch,
    findVar,
} from '@decky/ui'
import { FC } from 'react'
import { FaCheck } from 'react-icons/fa6'
import { SettingsManager } from '@state'
import { LogController } from '@lib'
import { trans_string as t } from '@utils'
import { showCreateLocalCollectionModal } from '../components/modals/LocalCollectionModals'

const MENU_ITEM_KEY = 'tab-master-local-collections'

const LocalCollectionLabel = ({ name, containsApp }: { name: string; containsApp: boolean }) => (
    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
        <div style={{ width: '1em', display: 'flex' }}>{containsApp && <FaCheck size='0.9em' />}</div>
        {name}
    </div>
)

function createLocalCollectionsMenuGroup(appid: number) {
    const localCollections = Object.entries(SettingsManager.getLocalCollections())

    return (
        <MenuGroup key={MENU_ITEM_KEY} label={t('LABEL_LOCAL_COLLECTIONS', 'Local Collections')}>
            {localCollections.map(([id, { name, apps }]) => (
                <MenuItem key={id} onSelected={() => SettingsManager.toggleAppInLocalCollection(id, appid)}>
                    <LocalCollectionLabel name={name} containsApp={apps.includes(appid)} />
                </MenuItem>
            ))}
            <MenuItem onSelected={() => showCreateLocalCollectionModal(appid)}>
                {t('LABEL_NEW_LOCAL_COLLECTION', 'New Local Collection...')}
            </MenuItem>
        </MenuGroup>
    )
}

// Steam keys the entries of its "Add to" and "Remove from" submenus as "add-all-to-new" and "remove-from-<id>".
function isCollectionMenuGroup(item: any) {
    const groupChildren = item?.props?.children
    return (
        Array.isArray(groupChildren) &&
        groupChildren.some(
            (child: any) =>
                typeof child?.key === 'string' &&
                (child.key === 'add-all-to-new' || child.key.startsWith('remove-from-'))
        )
    )
}

function spliceLocalCollectionsMenuGroup(children: any[], appid: number) {
    const propertiesMenuItemIdx = children.findIndex(item =>
        findInReactTree(item, x => x?.onSelected && x.onSelected.toString().includes('AppProperties'))
    )

    if (propertiesMenuItemIdx === -1) return

    const lastCollectionMenuGroupIdx = children.findLastIndex(isCollectionMenuGroup)
    const insertIdx = lastCollectionMenuGroupIdx !== -1 ? lastCollectionMenuGroupIdx + 1 : propertiesMenuItemIdx

    children.splice(insertIdx, 0, createLocalCollectionsMenuGroup(appid))
}

function isOpeningAppContextMenu(items: any[]) {
    if (!items?.length) return false

    return !!findInReactTree(
        items,
        x => x?.props?.onSelected && x?.props?.onSelected.toString().includes('launchSource')
    )
}

function removeExistingMenuGroup(items: any[]) {
    const existingIdx = items.findIndex((x: any) => x?.key === MENU_ITEM_KEY)
    if (existingIdx !== -1) {
        items.splice(existingIdx, 1)
    }
}

function findAppIdInTree(tree: any): number | undefined {
    return findInTree(tree, x => x?.app?.appid, { walkable: ['props', 'children'] })?.app.appid
}

// The appid passed to the outer render can be cached from a previously opened context menu.
function resolveAppId(menuItems: any[], appid: number) {
    const parentOverview = menuItems.find(
        (x: any) => x?._owner?.pendingProps?.overview?.appid && x._owner.pendingProps.overview.appid !== appid
    )
    if (parentOverview) {
        return parentOverview._owner.pendingProps.overview.appid as number
    }

    return findAppIdInTree(menuItems) ?? appid
}

function patchMenuItems(menuItems: any[], appid: number) {
    spliceLocalCollectionsMenuGroup(menuItems, resolveAppId(menuItems, appid))
}

/**
 * Patches the game context menu to add the local collections submenu.
 * Adapted from the SteamGridDB Decky plugin.
 * @returns A patch to remove when the plugin dismounts.
 */
export function patchAppContextMenu() {
    const patches: { outer?: Patch; inner?: Patch; extras: Patch[]; unpatch: () => void } = {
        extras: [],
        unpatch: () => {},
    }

    let LibraryContextMenu: any
    try {
        // TODO: once latest beta (Nov 2026) hits stable, only use findVar
        LibraryContextMenu = fakeRenderComponent(
            Object.values(
                (typeof findVar === 'function' ? findVar : findModuleByExport)(
                    (e: Export) => e?.toString && e.toString().includes('().LibraryContextMenu')
                )
            ).find(sibling => (sibling as any)?.toString().includes('navigator:')) as FC
        ).type
    } catch (e: any) {
        LogController.raiseError(`Failed to find the game context menu to patch \n ${e?.message}`)

        return patches
    }

    patches.outer = afterPatch(
        LibraryContextMenu.prototype,
        'render',
        (_: Record<string, unknown>[], component: any) => {
            const appid: number = component._owner
                ? component._owner.pendingProps.overview.appid
                : findAppIdInTree(component.props.children)

            if (!patches.inner) {
                patches.inner = afterPatch(component, 'type', (_: any, ret: any) => {
                    const prototypePatch = afterPatch(ret.type.prototype, 'render', (_: any, ret2: any) => {
                        const menuItems = ret2.props.children[0]
                        if (!isOpeningAppContextMenu(menuItems)) {
                            return ret2
                        }

                        try {
                            removeExistingMenuGroup(menuItems)
                        } catch (e) {
                            return ret2
                        }

                        patchMenuItems(menuItems, appid)

                        return ret2
                    })

                    patches.extras.push(prototypePatch)

                    // Steam re-renders the menu when it refreshes the app overview.
                    const refreshPatch = afterPatch(
                        ret.type.prototype,
                        'shouldComponentUpdate',
                        ([nextProps]: any, shouldUpdate: any) => {
                            try {
                                removeExistingMenuGroup(nextProps.children)
                            } catch (e) {
                                return shouldUpdate
                            }

                            if (shouldUpdate === true) {
                                patchMenuItems(nextProps.children, appid)
                            }

                            return shouldUpdate
                        }
                    )

                    patches.extras.push(refreshPatch)

                    return ret
                })
            } else if (Array.isArray(component.props.children)) {
                removeExistingMenuGroup(component.props.children)
                spliceLocalCollectionsMenuGroup(component.props.children, appid)
            }

            return component
        }
    )

    patches.unpatch = () => {
        patches.outer?.unpatch()
        patches.inner?.unpatch()
        patches.extras.forEach(patch => patch?.unpatch())
    }

    return patches
}
