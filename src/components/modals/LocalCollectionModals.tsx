import { ConfirmModal, Field, TextField, quickAccessControlsClasses, showModal } from '@decky/ui'
import { useState, Fragment } from 'react'
import { SettingsManager } from '@state'
import { trans_string as t } from '@utils'

type LocalCollectionNameModalProps = {
    title: string
    initialName?: string
    onConfirm: (name: string) => void
    closeModal?: () => void
}

const LocalCollectionNameModal = ({ title, initialName, onConfirm, closeModal }: LocalCollectionNameModalProps) => {
    const [name, setName] = useState<string>(initialName ?? '')
    const trimmedName = name.trim()

    return (
        <ConfirmModal
            strTitle={title}
            bOKDisabled={trimmedName === ''}
            onOK={() => {
                onConfirm(trimmedName)
                closeModal!()
            }}
            onCancel={() => closeModal!()}
        >
            <Field
                description={
                    <>
                        <div style={{ paddingBottom: '6px' }} className={quickAccessControlsClasses.PanelSectionTitle}>
                            {t('TITLE_LOCAL_COLLECTION_NAME', 'Local Collection Name')}
                        </div>
                        <TextField
                            value={name}
                            placeholder={t('PLACEHOLDER_LOCAL_COLLECTION_NAME', 'The name of this local collection')}
                            onChange={e => setName(e?.target.value)}
                        />
                    </>
                }
            />
        </ConfirmModal>
    )
}

/**
 * Shows a modal for creating a new local collection.
 * @param appid An optional app to add to the new local collection.
 */
export function showCreateLocalCollectionModal(appid?: number) {
    showModal(
        <LocalCollectionNameModal
            title={t('TITLE_CREATE_LOCAL_COLLECTION', 'Create New Local Collection')}
            onConfirm={name => SettingsManager.createLocalCollection(name, appid)}
        />
    )
}

/**
 * Shows a modal for renaming a local collection.
 * @param id The id of the local collection.
 * @param currentName The current name of the local collection.
 */
export function showRenameLocalCollectionModal(id: string, currentName: string) {
    showModal(
        <LocalCollectionNameModal
            title={t('TITLE_RENAME_LOCAL_COLLECTION', 'Rename Local Collection')}
            initialName={currentName}
            onConfirm={name => SettingsManager.renameLocalCollection(id, name)}
        />
    )
}
