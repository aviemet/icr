import { useMemo } from "react"

import { Box } from "@/components"
import { Calendar, type DailyTotalGroup } from "@/components/Calendar"
import { VIEWS } from "@/components/Calendar/views"
import { type EventFormClient } from "@/domains/Clients/schedule/EventForm"
import { DEFAULT_SERVICE_TYPE_SLUG } from "@/domains/Clients/schedule/EventForm/defaultServiceTypeSlug"
import { scheduleEventTitle } from "@/features/CalendarSchedule"
import { resolveFirstDayOfWeek } from "@/lib/firstDayOfWeek"
import { usePageProps } from "@/lib/hooks"
import { useEventTitleFormatter } from "@/lib/hooks/useEventTitleFormatter"
import { useGetServiceTypes } from "@/queries"

import {
	entriesToEvents,
	isPatternEventResources,
	patternPresentationEmployees,
	serializerEntriesToDrafts,
	type PatternMemberClient,
} from "./entryEventMapping"
import { PATTERN_ANCHOR_MONDAY } from "./patternAnchor"
import { createPatternLocalizer } from "./patternLocalizer"

const PREVIEW_VIEWS = [VIEWS.weekStrip] as const

type TemplatePatternPreviewProps = {
	client: PatternMemberClient
	memberClients?: EventFormClient[]
	entries: Schema.ShiftTemplateEntry[] | undefined
}

export function TemplatePatternPreview({ client, memberClients, entries }: TemplatePatternPreviewProps) {
	const { settings } = usePageProps()
	const firstDayOfWeek = resolveFirstDayOfWeek(settings?.first_day_of_week)
	const localizer = useMemo(() => createPatternLocalizer(firstDayOfWeek), [firstDayOfWeek])
	const formatEventTitle = useEventTitleFormatter()
	const { data: serviceTypes = [] } = useGetServiceTypes()
	const defaultClientIds = useMemo(
		() => (memberClients && memberClients.length > 0
			? memberClients.map(member => member.id)
			: [client.id]),
		[client.id, memberClients],
	)
	const drafts = useMemo(
		() => serializerEntriesToDrafts(entries, DEFAULT_SERVICE_TYPE_SLUG, defaultClientIds),
		[defaultClientIds, entries],
	)
	const presentationClients = useMemo(
		() => (memberClients && memberClients.length > 0 ? memberClients : [client]),
		[client, memberClients],
	)
	const catalog = useMemo(() => ({
		client,
		memberClients: memberClients && memberClients.length > 0 ? memberClients : undefined,
		employees: patternPresentationEmployees(presentationClients, [], drafts),
		serviceTypes,
		firstDayOfWeek,
	}), [client, drafts, firstDayOfWeek, memberClients, presentationClients, serviceTypes])
	const events = useMemo(
		() => entriesToEvents(drafts, catalog),
		[catalog, drafts],
	)
	const dailyTotalGroups = useMemo((): DailyTotalGroup[] | undefined => {
		if(!memberClients || memberClients.length === 0) return undefined
		return memberClients.map(member => ({
			id: member.id,
			label: member.first_name || member.full_name,
			color: member.color,
		}))
	}, [memberClients])

	return (
		<Box style={ { pointerEvents: "none" } }>
			<Calendar
				defaultDate={ PATTERN_ANCHOR_MONDAY }
				defaultView={ VIEWS.weekStrip }
				views={ PREVIEW_VIEWS }
				events={ events }
				localizer={ localizer }
				toolbar={ false }
				onClick={ () => false }
				maxEvents={ 8 }
				{ ...(dailyTotalGroups ? { dailyTotalGroups } : {}) }
				defaultTitleBuilder={ event => scheduleEventTitle(
					formatEventTitle,
					event,
					isPatternEventResources(event.resources) ? event.resources : undefined,
				) }
			/>
		</Box>
	)
}
