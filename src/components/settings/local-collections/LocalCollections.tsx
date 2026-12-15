import { ButtonItem, Field } from '@decky/ui'
import { useSettingsContext } from '@state'
import { getAllOverviewsFromTypes, trans_string as t } from '@utils'
import { Fragment } from 'react'
import { showCreateLocalCollectionModal } from '../../modals/LocalCollectionModals'
import { LocalCollectionEntry } from './LocalCollectionEntry'
import { LocalCollectionStyles } from '../../styles/LocalCollectionStyles'

export const LocalCollections = () => {
    const { localCollections } = useSettingsContext()

    const appsList = getAllOverviewsFromTypes(['games', 'music', 'software'])
    const appsMap = Object.fromEntries(appsList.map(entry => [entry.appid, entry]))

    return (
        <>
            <LocalCollectionStyles />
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
