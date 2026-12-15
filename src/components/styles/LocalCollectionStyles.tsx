import { gamepadDialogClasses } from '@decky/ui'

/**
 * All css styling for TabMaster's LocalCollections.
 */
export const LocalCollectionStyles = ({}) => {
    return (
        <style>{`
          /* The button item */
          .tab-master-local-collection-settings .styled-btn {
            padding: 0 !important;
          }
          .tab-master-local-collection-settings .styled-btn > div {
            margin-top: 0.5rem;
          }
          .tab-master-local-collection-settings .styled-btn .${gamepadDialogClasses.FieldLeftColumn} {
            display: none;
          }
          .tab-master-local-collection-settings .styled-btn .${gamepadDialogClasses.FieldRightColumn} {
            width: 100%;
            max-width: 100% !important;
          }
          .tab-master-local-collection-settings .${gamepadDialogClasses.FieldRightColumn} .styled-btn > div {
            padding: 0rem !important;
          }
          .tab-master-local-collection-settings .styled-btn .${gamepadDialogClasses.FieldChildrenInner} {
            width: 100%;
          }
          .tab-master-local-collection-settings .styled-btn .${gamepadDialogClasses.FieldChildrenWithIcon} {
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
    )
}
