import { Stack, Text, Title, Group, Box } from "@mantine/core"
import clsx from "clsx"

import { useCalendarContext, EventResources, BaseCalendarEvent } from "@/components/Calendar"
import { FormattedTitle } from "@/components/FormattedTitle"
import { formatter, vars } from "@/lib"

import * as classes from "../CalendarPopover.css"

interface EventDetailsProps<TEventResources extends EventResources> {
	event: BaseCalendarEvent<TEventResources>
}

export function EventDetails<TEventResources extends EventResources>({ event }: EventDetailsProps<TEventResources>) {
	const { localizer, getEventTitle } = useCalendarContext()
	const color = event.color || vars.colors.primaryColors.filled

	const displayProperties = {
		displayStart: event.start,
		displayEnd: event.end,
		allDay: event.allDay,
	}

	return (
		<Stack gap="xs">
			<Group justify="space-between">
				<Group gap="xs">
					<Box
						className={ clsx(classes.eventColor) }
						style={ { backgroundColor: color } }
					/>
					<Title order={ 4 }>
						<FormattedTitle text={ getEventTitle(event, displayProperties) } />
					</Title>
				</Group>
			</Group>

			<Text size="sm">
				<strong>Start:</strong> { formatter.datetime.dateTimeShort(event.start) }
			</Text>

			<Text size="sm">
				<strong>End:</strong> { formatter.datetime.dateTimeShort(event.end) }
			</Text>

			{ event.allDay
				? <Text size="sm">All day event</Text>
				: <Text size="sm">
					<strong>Hours:</strong> { formatter.number.decimal(localizer.duration(event.start, event.end) / 60, 1) }
				</Text>
			}
		</Stack>
	)
}
