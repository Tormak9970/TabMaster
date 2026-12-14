import { ButtonItem, Field, gamepadDialogClasses } from '@decky/ui'
import { useSettingsContext } from '@state'
import { getAllOverviewsFromTypes, trans_string as t } from '@utils'
import { Fragment } from 'react'
import { showCreateLocalCollectionModal } from '../../modals/LocalCollectionModals'
import { LocalCollectionEntry } from './LocalCollectionEntry'

export const LocalCollections = () => {
    const { localCollections } = useSettingsContext()

    const appsList = getAllOverviewsFromTypes(['games', 'music', 'software'])
    const appsMap = Object.fromEntries(appsList.map(entry => [entry.appid, entry]))

    return (
        <>
            <style>{`
              /* The button item */
              .tab-master-local-collection-settings .styled-btn {
                padding: 0 !important;
              }
              .tab-master-local-collection-settings .styled-btn > div {
                margin-top: 0.5rem;
              }
              .tab-master-local-collection-settings .styled-btn .${(gamepadDialogClasses as any).FieldLeftColumn} {
                display: none;
              }
              .tab-master-local-collection-settings .styled-btn .${(gamepadDialogClasses as any).FieldRightColumn} {
                width: 100%;
                max-width: 100% !important;
              }
              .tab-master-local-collection-settings .${(gamepadDialogClasses as any).FieldRightColumn} .styled-btn > div {
                padding: 0rem !important;
              }
              .tab-master-local-collection-settings .styled-btn .${gamepadDialogClasses.FieldChildrenInner} {
                width: 100%;
              }
              .tab-master-local-collection-settings .styled-btn .${(gamepadDialogClasses as any).FieldChildrenWithIcon} {
                width: 100%;
              }

              .tab-master-local-collection-settings .local-collection-entry {
                background-color: #23262e;
                margin-top: 0.5rem;
              }

              .tab-master-local-collection-settings .local-collection-entry > div > div > .${gamepadDialogClasses.Field} {
                background: #23262e !important;
                margin-top: 0 !important;
                padding-right: 0 !important;
              }
            `}</style>
            <div className='tab-master-local-collection-settings'>
                <Field
                    label={t('LABEL_LOCAL_COLLECTIONS', 'Local Collections')}
                    description={t(
                        'DESCRIPTION_LOCAL_COLLECTIONS',
                        "Collections that are only stored on this device and aren't synced to Steam. Apps can also be added from their context menu."
                    )}
                >
                    <div className='styled-btn'>
                        <ButtonItem onClick={() => showCreateLocalCollectionModal()}>
                            {t('LABEL_NEW_LOCAL_COLLECTION', 'New Local Collection...')}
                        </ButtonItem>
                    </div>
                </Field>
                {Object.entries(localCollections).map(([id, localCollection]) => (
                    <LocalCollectionEntry
                        key={id}
                        id={id}
                        localCollection={localCollection}
                        appsList={appsList}
                        appsMap={appsMap}
                    />
                ))}
            </div>
        </>
    )
}
