import {
    ButtonItem,
    DialogButton,
    Field,
    Focusable,
    quickAccessControlsClasses,
    showModal,
    SingleDropdownOption,
} from '@decky/ui'
import { LocalCollection, SteamAppOverview } from '@types'
import { getAppIconType, playUISound, trans_string as t } from '@utils'
import { SettingsManager } from '@state'
import { useState, Fragment, CSSProperties } from 'react'
import { BiSolidDownArrow } from 'react-icons/bi'
import { FaPen } from 'react-icons/fa6'
import { GuardedDeleteButton } from '../../utils/GuardedDeleteButton'
import { TrashButton } from '../../generic/TrashButton'
import { ListSearchModal } from '../../modals/ListSearchModal'
import { showRenameLocalCollectionModal } from '../../modals/LocalCollectionModals'

const iconButtonStyle: CSSProperties = {
    height: '40px',
    width: '42px',
    minWidth: 0,
    padding: '10px 12px',
    marginLeft: 'auto',
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
}

type GamesModalProps = {
    onSelect: (option: SingleDropdownOption) => void
    dropdownOptions: SingleDropdownOption[]
    closeModal?: () => void
}

const GamesModalWrapper = ({ onSelect, dropdownOptions, closeModal }: GamesModalProps) => {
    return (
        <ListSearchModal
            entryLabel={t('LABEL_YOUR_APPS', 'Your Apps')}
            rgOptions={dropdownOptions}
            onSelectOption={onSelect}
            determineEntryIcon={getAppIconType}
            closeModal={closeModal}
        />
    )
}

type LocalCollectionEntryProps = {
    id: string
    localCollection: LocalCollection
    appsList: SteamAppOverview[]
    appsMap: Record<string, SteamAppOverview>
}

export const LocalCollectionEntry = ({ id, localCollection, appsList, appsMap }: LocalCollectionEntryProps) => {
    const [isOpen, setIsOpen] = useState(false)
    const { name, apps } = localCollection

    const dropdownOptions: SingleDropdownOption[] = appsList
        .filter(app => !apps.includes(app.appid))
        .map(app => {
            return { label: app.display_name, data: { appid: app.appid, appType: app.app_type } }
        })

    return (
        <div className='local-collection-entry'>
            <div style={{ margin: '0', width: 'calc(100% - 2rem)', padding: '0 16px' }}>
                <div
                    style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        width: '100%',
                    }}
                >
                    <div
                        style={{ padding: '12px 0', float: 'left' }}
                        className={quickAccessControlsClasses.PanelSectionTitle}
                    >
                        {name} - {apps.length}{' '}
                        {apps.length === 1 ? t('LABEL_APP_SINGULAR', 'App') : t('LABEL_APP_PLURAL', 'Apps')}
                    </div>
                    <Field childrenContainerWidth='max' className='no-sep'>
                        <Focusable style={{ width: '100%', display: 'flex' }}>
                            <Focusable style={{ marginRight: '0.5rem' }}>
                                <DialogButton
                                    onClick={() => {
                                        playUISound('/sounds/deck_ui_misc_01.wav')
                                        setIsOpen(isOpen => !isOpen)
                                    }}
                                    style={iconButtonStyle}
                                    onOKActionDescription={
                                        isOpen
                                            ? t('LABEL_TAG_OVERRIDE_COLLAPSE', 'Collapse')
                                            : t('LABEL_TAG_OVERRIDE_EXPAND', 'Expand')
                                    }
                                >
                                    <BiSolidDownArrow
                                        style={{
                                            transform: !isOpen ? 'rotate(90deg)' : '',
                                            transition: 'transform 0.2s ease-in-out',
                                        }}
                                    />
                                </DialogButton>
                            </Focusable>
                            <Focusable style={{ marginRight: '0.5rem' }}>
                                <DialogButton
                                    onClick={() => showRenameLocalCollectionModal(id, name)}
                                    style={iconButtonStyle}
                                    onOKActionDescription={t('LABEL_RENAME', 'Rename')}
                                >
                                    <FaPen size='.9em' />
                                </DialogButton>
                            </Focusable>
                            <Focusable>
                                <GuardedDeleteButton
                                    title={t('TITLE_ALL_CAPS_WARNING', 'WARNING!')}
                                    style={iconButtonStyle}
                                    confirmationMessage={t(
                                        'MESSAGE_DELETE_LOCAL_COLLECTION_CONFIRM',
                                        "Are you sure you want to delete this local collection? Tabs that use it will need to be fixed. This can't be undone."
                                    )}
                                    onDelete={() => SettingsManager.deleteLocalCollection(id)}
                                />
                            </Focusable>
                        </Focusable>
                    </Field>
                </div>
            </div>
            {isOpen && (
                <>
                    <div style={{ padding: '10px 18px' }}>
                        {apps.map(appid => (
                            <Field
                                key={appid}
                                label={appsMap[appid]?.display_name ?? appid.toString()}
                                childrenContainerWidth='min'
                                bottomSeparator='none'
                            >
                                <TrashButton onClick={() => SettingsManager.toggleAppInLocalCollection(id, appid)} />
                            </Field>
                        ))}
                    </div>
                    <div className='styled-btn no-sep'>
                        <ButtonItem
                            onClick={() => {
                                showModal(
                                    <GamesModalWrapper
                                        onSelect={option =>
                                            SettingsManager.toggleAppInLocalCollection(id, option.data.appid)
                                        }
                                        dropdownOptions={dropdownOptions}
                                    />
                                )
                            }}
                        >
                            {t('LABEL_TAGS_ADD_APP', 'Add App')}
                        </ButtonItem>
                    </div>
                </>
            )}
        </div>
    )
}
