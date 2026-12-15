import { Button, Text } from "@mantine/core"
import { modals } from "@mantine/modals"
import clsx from "clsx"
import { useState } from "react"
import { useTranslation } from "react-i18next"

import { ActionIcon, Box, Group, Link, Stack, Title, Tooltip } from "@/components"
import { DeleteButton, EditButton } from "@/components/Button"
import * as iconActionClasses from "@/components/Button/IconActionButton.css"
import { BaseCalendarEvent, useCalendarContext } from "@/components/Calendar"
import { CalendarLocalizer } from "@/components/Calendar/lib/localizers"
import { TrashIcon } from "@/components/Icons"
import { EventForm, type EventFormClient } from "@/domains/Clients/schedule/EventForm"
import { OpenShiftPopoverContent } from "@/domains/Clients/schedule/OpenShiftPopoverContent"
import { type ScheduleRecurrenceResources } from "@/features/CalendarSchedule"
import { formatter, Routes } from "@/lib"
import { useDeleteClientCalendarEvent } from "@/queries/clients"

import { eventPopoverDetails } from "./eventDetails"
import * as classes from "./EventPopoverContent.css"

export interface EventPopoverContentProps {
	event: BaseCalendarEvent
	localizer: CalendarLocalizer
	primaryResource?: "client" | "employee"
	directors?: Schema.EmployeesPersisted[]
	canClaimOpenShift?: boolean
	onShiftSaved?: (shiftId: string) => void
}

function isEmployeeResource(value: unknown): value is Schema.ShiftsClient["employee"] {
	if(typeof value !== "object" || value === null) return false
	if(!("slug" in value) || !("name" in value)) return false

	return typeof value.slug === "string" && typeof value.name === "string"
}

function isClientResource(value: unknown): value is EventFormClient {
	if(typeof value !== "object" || value === null) return false
	if(!("id" in value) || !("slug" in value)) return false

	return typeof value.id === "string" && typeof value.slug === "string"
}

function isShiftPopoverEvent(event: BaseCalendarEvent): boolean {
	const shiftResource = event.resources?.shift
	if(typeof shiftResource === "object" && shiftResource !== null && "service_type_id" in shiftResource && shiftResource.service_type_id) return true
	if(isEmployeeResource(event.resources?.employee)) return true
	const supportContact = event.resources?.support_contact
	return typeof supportContact === "object" && supportContact !== null
}

function getRecurrenceResources(
	resources: BaseCalendarEvent["resources"],
): ScheduleRecurrenceResources | undefined {
	if(typeof resources !== "object" || resources === null || !("recurrence" in resources)) return undefined
	const recurrence = resources.recurrence
	if(typeof recurrence !== "object" || recurrence === null) return undefined
	if(!("masterId" in recurrence) || !("occurrenceStartsAt" in recurrence) || !("isRecurring" in recurrence)) {
		return undefined
	}
	if(typeof recurrence.masterId !== "string") return undefined
	if(typeof recurrence.occurrenceStartsAt !== "string") return undefined
	if(typeof recurrence.isRecurring !== "boolean") return undefined
	const patterns = ("patterns" in recurrence && Array.isArray(recurrence.patterns))
		? recurrence.patterns.filter((pattern): pattern is NonNullable<typeof pattern> => {
			return typeof pattern === "object" && pattern !== null
		})
		: []
	return {
		masterId: recurrence.masterId,
		occurrenceStartsAt: recurrence.occurrenceStartsAt,
		isRecurring: recurrence.isRecurring,
		patterns,
	}
}

export function EventPopoverContent({
	event,
	localizer,
	primaryResource = "employee",
	directors = [],
	canClaimOpenShift = false,
	onShiftSaved,
}: EventPopoverContentProps) {
	const { t } = useTranslation()
	const [editing, setEditing] = useState(false)
	const { closePopover } = useCalendarContext()
	const recurrence = getRecurrenceResources(event.resources)

	const details = eventPopoverDetails(event.resources)
	const color = event.color || "#000000"
	const isOpenShift = event.open === true
	const recordLabel = isShiftPopoverEvent(event)
		? t("views.clients.schedule.popover.shift")
		: t("views.clients.schedule.popover.event")

	const employee = isEmployeeResource(event.resources?.employee) ? event.resources?.employee : undefined
	const client = isClientResource(event.resources?.client) ? event.resources.client : undefined

	let primaryLink: { href: string, label: string } | null = null
	if(primaryResource === "client" && client) {
		primaryLink = { href: Routes.client(client.slug), label: client.full_name || client.name }
	} else if(employee) {
		primaryLink = { href: Routes.employee(employee.slug), label: employee.name }
	}

	let secondaryLink: { href: string, label: string } | null = null
	if(primaryResource === "client" && employee) {
		secondaryLink = { href: Routes.employee(employee.slug), label: employee.name }
	} else if(primaryResource === "employee" && client) {
		secondaryLink = { href: Routes.client(client.slug), label: client.full_name || client.name }
	}

	const deleteEvent = useDeleteClientCalendarEvent({
		params: {
			slug: client?.slug ?? "",
			id: recurrence?.masterId ?? String(event.id),
			householdSlug: client?.household?.slug,
		},
	})

	const handleRecurringDelete = () => {
		if(!recurrence) return

		modals.open({
			title: t("views.clients.schedule.event_form.delete_recurring_title"),
			children: (
				<Stack gap="md">
					<Text size="sm">
						{ t("views.clients.schedule.event_form.delete_recurring_body") }
					</Text>
					<Group justify="flex-end">
						<Button
							variant="default"
							color="red"
							onClick={ () => {
								modals.closeAll()
								deleteEvent.mutate({
									edit_scope: "one",
									occurrence_starts_at: recurrence.occurrenceStartsAt,
								}, {
									onSuccess: () => closePopover(),
								})
							} }
						>
							{ t("views.clients.schedule.event_form.delete_this_occurrence") }
						</Button>
						<Button
							variant="default"
							color="red"
							onClick={ () => {
								modals.closeAll()
								deleteEvent.mutate({
									edit_scope: "future",
									occurrence_starts_at: recurrence.occurrenceStartsAt,
								}, {
									onSuccess: () => closePopover(),
								})
							} }
						>
							{ t("views.clients.schedule.event_form.delete_this_and_future") }
						</Button>
						<Button
							color="red"
							onClick={ () => {
								modals.closeAll()
								deleteEvent.mutate({ edit_scope: "all" }, {
									onSuccess: () => closePopover(),
								})
							} }
						>
							{ t("views.clients.schedule.event_form.delete_entire_series") }
						</Button>
					</Group>
				</Stack>
			),
		})
	}

	if(isOpenShift) {
		return (
			<OpenShiftPopoverContent
				event={ event }
				localizer={ localizer }
				client={ client }
				directors={ directors }
				canClaim={ canClaimOpenShift }
				onShiftSaved={ onShiftSaved }
			/>
		)
	}

	if(editing && client) {
		return (
			<EventForm
				client={ client }
				directors={ directors }
				event={ event }
				onShiftSaved={ onShiftSaved }
				onSuccess={ () => {
					closePopover()
				} }
				onCancel={ () => setEditing(false) }
			/>
		)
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
						{ primaryLink
							? <Link href={ primaryLink.href }>{ primaryLink.label }</Link>
							: event.title }
					</Title>
				</Group>
				{ client && (
					<Group gap="xs">
						<EditButton
							label={ recordLabel }
							onClick={ () => setEditing(true) }
						/>
						{ recurrence?.isRecurring
							? (
								<Tooltip label={ t("views.clients.schedule.event_form.delete_recurring_title") } withArrow position="left">
									<ActionIcon
										variant="transparent"
										aria-label={ t("views.clients.schedule.event_form.delete_recurring_title") }
										className={ clsx(iconActionClasses.iconAction, iconActionClasses.deleteAction) }
										onClick={ handleRecurringDelete }
									>
										<TrashIcon size={ 14 } />
									</ActionIcon>
								</Tooltip>
							)
							: (
								<DeleteButton
									label={ recordLabel }
									onDelete={ () => {
										deleteEvent.mutate(undefined, {
											onSuccess: () => closePopover(),
										})
									} }
								/>
							) }
					</Group>
				) }
			</Group>

			{ secondaryLink && (
				<Text size="sm">
					<Link href={ secondaryLink.href }>{ secondaryLink.label }</Link>
				</Text>
			) }

			{ details.typeName && (
				<Text size="sm">
					<strong>{ t("views.clients.schedule.popover.type") }:</strong>{ " " }
					{ details.typeName }
				</Text>
			) }

			<Text size="sm">
				<strong>{ t("views.clients.schedule.popover.start") }:</strong>{ " " }
				{ formatter.datetime.dateTimeShort(event.start) }
			</Text>

			<Text size="sm">
				<strong>{ t("views.clients.schedule.popover.end") }:</strong>{ " " }
				{ formatter.datetime.dateTimeShort(event.end) }
			</Text>

			{ event.allDay
				? <Text size="sm">{ t("views.clients.schedule.popover.all_day") }</Text>
				: <Text size="sm">
					<strong>{ t("views.clients.schedule.popover.hours") }:</strong>{ " " }
					{ formatter.number.decimal(localizer.duration(event.start, event.end) / 60, 1) }
				</Text>
			}

			{ details.mileage && (
				<Text size="sm">
					<strong>{ t("views.clients.schedule.popover.mileage") }:</strong>{ " " }
					{ details.mileage }
				</Text>
			) }

			{ details.notes && (
				<Text size="sm" lineClamp={ 3 }>
					<strong>{ t("views.clients.schedule.popover.notes") }:</strong>{ " " }
					{ details.notes }
				</Text>
			) }
		</Stack>
	)
}
