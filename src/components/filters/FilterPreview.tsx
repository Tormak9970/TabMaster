import { Fragment, createElement } from 'react'
import {
    FilterIcons,
    FilterLabels,
    compatCategoryToLabel,
    steamFrameCompatCategoryToLabel,
    steamMachineCompatCategoryToLabel,
    steamOSCompatCategoryToLabel,
} from './Filters'
import { MicroSDeckInterop } from '@lib'
import {
    trans_string as t,
    getAchievementDisplayData,
    getDateFilterDisplayData,
    getReviewScoreFilterLabel,
    getSizeOnDiskDisplayData,
    getTimePlayed,
} from '@utils'
import { TabFilterSettings, FilterType, SdCardParamType } from '@types'

type FilterPreviewGenericProps = {
    filter: TabFilterSettings<FilterType>
    displayData: string | undefined
    isInverted?: boolean
}

const FilterPreviewGeneric = ({ filter, displayData, isInverted }: FilterPreviewGenericProps) => {
    return (
        <div style={{ display: 'flex' }}>
            <div style={{ marginRight: '7px' }}>{createElement(FilterIcons[filter.type], { size: '.8em' })}</div>
            <div>
                <b>{FilterLabels()[filter.type]}</b>
                {' - ' + displayData + (isInverted ? ` (${t('LABEL_FILTER_INVERTED', 'inverted')})` : '')}
            </div>
        </div>
    )
}

type FilterPreviewProps<T extends FilterType> = {
    filter: TabFilterSettings<T>
}

const CollectionFilterPreview = ({ filter }: FilterPreviewProps<'collection'>) => {
    return (
        <FilterPreviewGeneric
            filter={filter}
            displayData={filter.params.name ?? filter.params.id}
            isInverted={filter.inverted}
        />
    )
}

const InstalledFilterPreview = ({ filter }: FilterPreviewProps<'installed'>) => {
    return (
        <FilterPreviewGeneric
            filter={filter}
            displayData={filter.params.installed ? t('LABEL_YES', 'yes') : t('LABEL_NO', 'no')}
        />
    )
}

const RegexFilterPreview = ({ filter }: FilterPreviewProps<'regex'>) => {
    return <FilterPreviewGeneric filter={filter} displayData={filter.params.regex} isInverted={filter.inverted} />
}

const FriendsFilterPreview = ({ filter }: FilterPreviewProps<'friends'>) => {
    return (
        <FilterPreviewGeneric
            filter={filter}
            displayData={`${filter.params.friends.length} ${filter.params.friends.length == 1 ? t('LABEL_FRIEND_SINGULAR', 'friend') : t('LABEL_FRIENDS_PLURAL', 'friends')}`}
            isInverted={filter.inverted}
        />
    )
}

const TagsFilterPreview = ({ filter }: FilterPreviewProps<'tags'>) => {
    return (
        <FilterPreviewGeneric
            filter={filter}
            displayData={`${filter.params.tags.length} ${filter.params.tags.length == 1 ? t('LABEL_TAG_SINGULAR', 'tag') : t('LABEL_TAGS_PLURAL', 'tags')}`}
            isInverted={filter.inverted}
        />
    )
}

const WhitelistFilterPreview = ({ filter }: FilterPreviewProps<'whitelist'>) => {
    return (
        <FilterPreviewGeneric
            filter={filter}
            displayData={`${filter.params.games.length} ${t('LABEL_WHITELISTED', 'whitelisted')}`}
        />
    )
}

const BlackListFilterPreview = ({ filter }: FilterPreviewProps<'blacklist'>) => {
    return (
        <FilterPreviewGeneric
            filter={filter}
            displayData={`${filter.params.games.length} ${t('LABEL_BLACKLISTED', 'blacklisted')}`}
        />
    )
}

const MergeFilterPreview = ({ filter }: FilterPreviewProps<'merge'>) => {
    return (
        <FilterPreviewGeneric
            filter={filter}
            displayData={`${filter.params.filters.length} ${t('LABEL_GROUPED_FILTERS', 'grouped filters')}`}
            isInverted={filter.inverted}
        />
    )
}

const PlatformFilterPreview = ({ filter }: FilterPreviewProps<'platform'>) => {
    return (
        <FilterPreviewGeneric
            filter={filter}
            displayData={filter.params.platform === 'steam' ? 'Steam' : t('LibraryTab_NonSteam', 'Non Steam', true)}
        />
    )
}

const DeckCompatFilterPreview = ({ filter }: FilterPreviewProps<'deck compatibility'>) => {
    return (
        <FilterPreviewGeneric
            filter={filter}
            displayData={compatCategoryToLabel(filter.params.category)}
            isInverted={filter.inverted}
        />
    )
}

const SteamOSCompatFilterPreview = ({ filter }: FilterPreviewProps<'steamos compatibility'>) => {
    return (
        <FilterPreviewGeneric
            filter={filter}
            displayData={steamOSCompatCategoryToLabel(filter.params.category)}
            isInverted={filter.inverted}
        />
    )
}

const SteamMachineCompatFilterPreview = ({ filter }: FilterPreviewProps<'machine compatibility'>) => {
    return (
        <FilterPreviewGeneric
            filter={filter}
            displayData={steamMachineCompatCategoryToLabel(filter.params.category)}
            isInverted={filter.inverted}
        />
    )
}

const SteamFrameCompatFilterPreview = ({ filter }: FilterPreviewProps<'frame compatibility'>) => {
    return (
        <FilterPreviewGeneric
            filter={filter}
            displayData={steamFrameCompatCategoryToLabel(filter.params.category)}
            isInverted={filter.inverted}
        />
    )
}

const ReviewScoreFilterPreview = ({ filter }: FilterPreviewProps<'review score'>) => {
    const { scoreThreshold, condition, type } = filter.params
    let displayData: string = getReviewScoreFilterLabel(scoreThreshold, condition, type)

    return <FilterPreviewGeneric filter={filter} displayData={displayData} />
}

const TimePlayedFilterPreview = ({ filter }: FilterPreviewProps<'time played'>) => {
    const { timeThreshold, condition, units } = filter.params

    return <FilterPreviewGeneric filter={filter} displayData={getTimePlayed(timeThreshold, condition, units)} />
}

const SizeOnDiskFilterPreview = ({ filter }: FilterPreviewProps<'size on disk'>) => {
    const { gbThreshold, condition } = filter.params

    return <FilterPreviewGeneric filter={filter} displayData={getSizeOnDiskDisplayData(gbThreshold, condition)} />
}

const ReleaseDateFilterPreview = ({ filter }: FilterPreviewProps<'release date'>) => {
    const displayData = getDateFilterDisplayData(
        filter.type,
        filter.params.date,
        filter.params.daysAgo,
        filter.params.isUnknown,
        filter.params.condition
    )

    return <FilterPreviewGeneric filter={filter} displayData={displayData} />
}

const PurchaseDateFilterPreview = ({ filter }: FilterPreviewProps<'purchase date'>) => {
    const displayData = getDateFilterDisplayData(
        filter.type,
        filter.params.date,
        filter.params.daysAgo,
        filter.params.isUnknown,
        filter.params.condition
    )

    return <FilterPreviewGeneric filter={filter} displayData={displayData} />
}

const LastPlayedFilterPreview = ({ filter }: FilterPreviewProps<'last played'>) => {
    const displayData = getDateFilterDisplayData(
        filter.type,
        filter.params.date,
        filter.params.daysAgo,
        filter.params.isUnknown,
        filter.params.condition
    )

    return <FilterPreviewGeneric filter={filter} displayData={displayData} />
}

const FamilySharingFilterPreview = ({ filter }: FilterPreviewProps<'family sharing'>) => {
    return (
        <FilterPreviewGeneric
            filter={filter}
            displayData={filter.params.isFamilyShared ? t('LABEL_YES', 'yes') : t('LABEL_NO', 'no')}
        />
    )
}

const DemoFilterPreview = ({ filter }: FilterPreviewProps<'demo'>) => {
    return (
        <FilterPreviewGeneric
            filter={filter}
            displayData={filter.params.isDemo ? t('LABEL_YES', 'yes') : t('LABEL_NO', 'no')}
        />
    )
}

const ComingSoonFilterPreview = ({ filter }: FilterPreviewProps<'coming soon'>) => {
    return (
        <FilterPreviewGeneric
            filter={filter}
            displayData={filter.params.isComingSoon ? t('LABEL_YES', 'yes') : t('LABEL_NO', 'no')}
        />
    )
}

const StreamableFilterPreview = ({ filter }: FilterPreviewProps<'streamable'>) => {
    return (
        <FilterPreviewGeneric
            filter={filter}
            displayData={filter.params.isStreamable ? t('LABEL_YES', 'yes') : t('LABEL_NO', 'no')}
        />
    )
}

const SteamFeaturesFilterPreview = ({ filter }: FilterPreviewProps<'steam features'>) => {
    return (
        <FilterPreviewGeneric
            filter={filter}
            displayData={`${filter.params.features.length} ${filter.params.features.length == 1 ? t('LABEL_FEATURE_SINGULAR', 'feature') : t('LABEL_FEATURE_PLURAL', 'features')}`}
            isInverted={filter.inverted}
        />
    )
}

const AchievementsFilterPreview = ({ filter }: FilterPreviewProps<'achievements'>) => {
    const { threshold, thresholdType, condition } = filter.params

    let displayData = getAchievementDisplayData(condition)

    return (
        <FilterPreviewGeneric
            filter={filter}
            displayData={`${threshold}${thresholdType === 'percent' ? '%' : ''} ${displayData}`}
        />
    )
}

const SDCardFilterPreview = ({ filter }: FilterPreviewProps<'sd card'>) => {
    let displayData: string
    switch (filter.params.card) {
        case SdCardParamType.ANY:
            displayData = t('LABEL_ANY', 'Any')
            break
        case SdCardParamType.INSTALLED:
        case undefined:
            displayData = t('LABEL_INSERTED', 'Inserted')
            break
        default:
            displayData =
                (MicroSDeckInterop.isInstallOk() &&
                    window.MicroSDeck?.CardsAndGames.find(([card]) => card.uid === filter.params.card)?.[0].name) ||
                filter.params.card
    }
    return <FilterPreviewGeneric filter={filter} displayData={displayData} isInverted={filter.inverted} />
}

const InstallFolderFilterPreview = ({ filter }: FilterPreviewProps<'install folder'>) => {
    return <FilterPreviewGeneric filter={filter} displayData={filter.params.driveName} isInverted={filter.inverted} />
}

const LocalCollectionFilterPreview = ({ filter }: FilterPreviewProps<'local collection'>) => {
    return <FilterPreviewGeneric filter={filter} displayData={filter.params.name} isInverted={filter.inverted} />
}

/**
 * Generates the preview data for filters in a merge group.
 */
export const FilterPreview = ({ filter }: FilterPreviewProps<FilterType>) => {
    if (filter) {
        switch (filter.type) {
            case 'collection':
                return <CollectionFilterPreview filter={filter as TabFilterSettings<'collection'>} />
            case 'installed':
                return <InstalledFilterPreview filter={filter as TabFilterSettings<'installed'>} />
            case 'regex':
                return <RegexFilterPreview filter={filter as TabFilterSettings<'regex'>} />
            case 'friends':
                return <FriendsFilterPreview filter={filter as TabFilterSettings<'friends'>} />
            case 'tags':
                return <TagsFilterPreview filter={filter as TabFilterSettings<'tags'>} />
            case 'whitelist':
                return <WhitelistFilterPreview filter={filter as TabFilterSettings<'whitelist'>} />
            case 'blacklist':
                return <BlackListFilterPreview filter={filter as TabFilterSettings<'blacklist'>} />
            case 'merge':
                return <MergeFilterPreview filter={filter as TabFilterSettings<'merge'>} />
            case 'platform':
                return <PlatformFilterPreview filter={filter as TabFilterSettings<'platform'>} />
            case 'deck compatibility':
                return <DeckCompatFilterPreview filter={filter as TabFilterSettings<'deck compatibility'>} />
            case 'steamos compatibility':
                return <SteamOSCompatFilterPreview filter={filter as TabFilterSettings<'steamos compatibility'>} />
            case 'machine compatibility':
                return <SteamMachineCompatFilterPreview filter={filter as TabFilterSettings<'machine compatibility'>} />
            case 'frame compatibility':
                return <SteamFrameCompatFilterPreview filter={filter as TabFilterSettings<'frame compatibility'>} />
            case 'review score':
                return <ReviewScoreFilterPreview filter={filter as TabFilterSettings<'review score'>} />
            case 'time played':
                return <TimePlayedFilterPreview filter={filter as TabFilterSettings<'time played'>} />
            case 'size on disk':
                return <SizeOnDiskFilterPreview filter={filter as TabFilterSettings<'size on disk'>} />
            case 'release date':
                return <ReleaseDateFilterPreview filter={filter as TabFilterSettings<'release date'>} />
            case 'purchase date':
                return <PurchaseDateFilterPreview filter={filter as TabFilterSettings<'purchase date'>} />
            case 'last played':
                return <LastPlayedFilterPreview filter={filter as TabFilterSettings<'last played'>} />
            case 'family sharing':
                return <FamilySharingFilterPreview filter={filter as TabFilterSettings<'family sharing'>} />
            case 'demo':
                return <DemoFilterPreview filter={filter as TabFilterSettings<'demo'>} />
            case 'coming soon':
                return <ComingSoonFilterPreview filter={filter as TabFilterSettings<'coming soon'>} />
            case 'streamable':
                return <StreamableFilterPreview filter={filter as TabFilterSettings<'streamable'>} />
            case 'steam features':
                return <SteamFeaturesFilterPreview filter={filter as TabFilterSettings<'steam features'>} />
            case 'achievements':
                return <AchievementsFilterPreview filter={filter as TabFilterSettings<'achievements'>} />
            case 'sd card':
                return <SDCardFilterPreview filter={filter as TabFilterSettings<'sd card'>} />
            case 'install folder':
                return <InstallFolderFilterPreview filter={filter as TabFilterSettings<'install folder'>} />
            case 'local collection':
                return <LocalCollectionFilterPreview filter={filter as TabFilterSettings<'local collection'>} />
            default:
                return <Fragment />
        }
    } else {
        return <Fragment />
    }
}
