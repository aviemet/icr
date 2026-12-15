import { Button, Text } from "@mantine/core"
import clsx from "clsx"
import { useState } from "react"
import { useTranslation } from "react-i18next"

import { Box, Group, Stack, Title } from "@/components"
import { BaseCalendarEvent, useCalendarContext } from "@/components/Calendar"
import { CalendarLocalizer } from "@/components/Calendar/lib/localizers"
import * as classes from "@/domains/Clients/EventPopoverContent/EventPopoverContent.css"
import { EventForm, type EventFormClient } from "@/domains/Clients/schedule/EventForm"
import { formatter } from "@/lib"

interface OpenShiftPopoverContentProps {
	event: BaseCalendarEvent
	localizer: CalendarLocalizer
	client?: EventFormClient
	directors: Schema.EmployeesPersisted[]
	canClaim: boolean
	onShiftSaved?: (shiftId: string) => void
}

export function OpenShiftPopoverContent({ event, localizer, client, directors, canClaim, onShiftSaved }: OpenShiftPopoverContentProps) {
	const { t } = useTranslation()
	const { closePopover } = useCalendarContext()
	const [claiming, setClaiming] = useState(false)

	if(claiming && client) {
		return (
			<EventForm
				client={ client }
				directors={ directors }
				selectedDate={ event.start }
				selectedEndDate={ event.end }
				onShiftSaved={ onShiftSaved }
				onSuccess={ closePopover }
				onCancel={ () => setClaiming(false) }
			/>
		)
	}

	return (
		<Stack gap="xs">
			<Group gap="xs">
				<Box className={ clsx(classes.eventColor) } style={ { backgroundColor: event.color } } />
				<Title order={ 4 }>{ t("views.clients.schedule.popover.open_shift") }</Title>
			</Group>

			<Text size="sm">{ t("views.clients.schedule.popover.open_shift_hint") }</Text>

			<Text size="sm">
				<strong>{ t("views.clients.schedule.popover.start") }:</strong>{ " " }
				{ formatter.datetime.dateTimeShort(event.start) }
			</Text>

			<Text size="sm">
				<strong>{ t("views.clients.schedule.popover.end") }:</strong>{ " " }
				{ formatter.datetime.dateTimeShort(event.end) }
			</Text>

			<Text size="sm">
				<strong>{ t("views.clients.schedule.popover.hours") }:</strong>{ " " }
				{ formatter.number.decimal(localizer.duration(event.start, event.end) / 60, 1) }
			</Text>

			{ canClaim && client && (
				<Button onClick={ () => setClaiming(true) }>
					{ t("views.clients.schedule.popover.claim_open_shift") }
				</Button>
			) }
		</Stack>
	)
}
