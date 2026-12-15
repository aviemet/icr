import { Stack, Text, Title, Group, Box } from "@mantine/core"
import clsx from "clsx"

import { useCalendarContext, EventResources, BaseCalendarEvent } from "@/components/Calendar"
import { FormattedTitle } from "@/components/FormattedTitle"
import { formatter, vars } from "@/lib"

import * as classes from "../CalendarPopover.css"

interface DefaultPopoverContentProps<TEventResources extends EventResources> {
	event: BaseCalendarEvent<TEventResources>
}

export function DefaultPopoverContent<TEventResources extends EventResources>({ event }: DefaultPopoverContentProps<TEventResources>) {
	const { localizer } = useCalendarContext()
	const color = event.color || vars.colors.primaryColors.filled

	return (
		<Stack gap="xs">
			<Group justify="space-between">
				<Group gap="xs">
					<Box
						className={ clsx(classes.eventColor) }
						style={ { backgroundColor: color } }
					/>
					<Title order={ 4 }>
						<FormattedTitle
							text={ event.titleBuilder
								? event.titleBuilder({
									start: event.start,
									end: event.end,
									allDay: event.allDay,
									title: event.title,
									resources: event.resources,
								})
								: event.title }
						/>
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
