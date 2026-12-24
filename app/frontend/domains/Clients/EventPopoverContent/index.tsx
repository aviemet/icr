import { Button, Text } from "@mantine/core"
import { modals } from "@mantine/modals"
import clsx from "clsx"
import { useState } from "react"
import { useTranslation } from "react-i18next"

import { ActionIcon, Box, Group, Link, Menu, Stack, Title } from "@/components"
import * as iconActionClasses from "@/components/Button/IconActionButton.css"
import { BaseCalendarEvent, useCalendarContext } from "@/components/Calendar"
import { calendarPopoverKeepOpenProps } from "@/components/Calendar/components/CalendarPopover/useCalendarPopover"
import { CalendarLocalizer } from "@/components/Calendar/lib/localizers"
import { CopyIcon, DotsIcon, EditIcon, TrashIcon, ViewIcon } from "@/components/Icons"
import { EventForm, type EventFormClient } from "@/domains/Clients/schedule/EventForm"
import { OpenShiftPopoverContent } from "@/domains/Clients/schedule/OpenShiftPopoverContent"
import { ClockShiftButton } from "@/domains/Clock/ClockShiftButton"
import { NotePopoverEditor } from "@/domains/Shifts/NotePopoverEditor"
import { NotePopoverViewer } from "@/domains/Shifts/NotePopoverViewer"
import { ShiftNoteButton } from "@/domains/Shifts/ShiftNoteButton"
import { copiedShiftFromEvent, type CopiedShift, type ScheduleRecurrenceResources } from "@/features/CalendarSchedule"
import { formatter, Routes } from "@/lib"
import { usePageProps } from "@/lib/hooks"
import { useDeleteClientCalendarEvent } from "@/queries/clients"

import { eventPopoverDetails } from "./eventDetails"
import * as classes from "./EventPopoverContent.css"

export interface EventPopoverContentProps {
	event: BaseCalendarEvent
	localizer: CalendarLocalizer
	primaryResource?: "client" | "employee"
	directors?: Schema.EmployeesPersisted[]
	canClaimOpenShift?: boolean
	canCopyShift?: boolean
	onCopyShift?: (copiedShift: CopiedShift) => void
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
	canCopyShift = false,
	onCopyShift,
	onShiftSaved,
}: EventPopoverContentProps) {
	const { t } = useTranslation()
	const { auth } = usePageProps()
	const [editing, setEditing] = useState(false)
	const [noteView, setNoteView] = useState<"none" | "edit" | "view">("none")
	const { closePopover } = useCalendarContext()
	const recurrence = getRecurrenceResources(event.resources)

	const details = eventPopoverDetails(event.resources)
	const shiftNote = details.shiftNote
	const ownShift = Boolean(shiftNote && auth.own_employee_id && shiftNote.employee_id === auth.own_employee_id)
	const shiftNoteWritable = ownShift
	const color = event.color || "#000000"
	const isOpenShift = event.open === true
	const recordLabel = isShiftPopoverEvent(event)
		? t("views.clients.schedule.popover.shift")
		: t("views.clients.schedule.popover.event")

	const employee = isEmployeeResource(event.resources?.employee) ? event.resources?.employee : undefined
	const client = isClientResource(event.resources?.client) ? event.resources.client : undefined
	const copiedShift = copiedShiftFromEvent(event)
	const canShowCopyShift = Boolean(canCopyShift && onCopyShift && copiedShift)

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

	const handleDelete = () => {
		if(recurrence?.isRecurring) {
			handleRecurringDelete()
			return
		}

		modals.openConfirmModal({
			title: `Delete ${recordLabel}`,
			children: (
				<Text size="sm">
					{ `Delete ${recordLabel}? This cannot be undone.` }
				</Text>
			),
			labels: { confirm: "Delete", cancel: "Cancel" },
			confirmProps: { color: "red" },
			onConfirm: () => {
				deleteEvent.mutate(undefined, {
					onSuccess: () => closePopover(),
				})
			},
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

	if(noteView === "edit" && shiftNote) {
		return (
			<NotePopoverEditor
				shiftId={ shiftNote.id }
				onCancel={ () => setNoteView("none") }
				onSuccess={ () => closePopover() }
			/>
		)
	}

	if(noteView === "view" && shiftNote) {
		return (
			<NotePopoverViewer
				shiftId={ shiftNote.id }
				onBack={ () => setNoteView("none") }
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
					<Menu position="bottom-end" shadow="md">
						<Menu.Target>
							<ActionIcon
								variant="transparent"
								aria-label={ t("views.clients.schedule.popover.actions") }
								className={ iconActionClasses.iconAction }
							>
								<DotsIcon size={ 16 } />
							</ActionIcon>
						</Menu.Target>
						<Menu.Dropdown { ...calendarPopoverKeepOpenProps }>
							{ isShiftPopoverEvent(event) && shiftNote && (
								<Menu.Item
									href={ Routes.shift(shiftNote.id) }
									icon={ <ViewIcon size={ 14 } /> }
								>
									{ t("views.clients.schedule.popover.view_shift") }
								</Menu.Item>
							) }
							<Menu.Item
								icon={ <EditIcon size={ 14 } /> }
								onClick={ () => setEditing(true) }
							>
								{ `Edit ${recordLabel}` }
							</Menu.Item>
							{ canShowCopyShift && copiedShift && (
								<Menu.Item
									icon={ <CopyIcon size={ 14 } /> }
									onClick={ () => {
										onCopyShift?.(copiedShift)
										closePopover()
									} }
								>
									{ t("views.clients.schedule.popover.copy_shift") }
								</Menu.Item>
							) }
							<Menu.Item
								color="red"
								icon={ <TrashIcon size={ 14 } /> }
								onClick={ handleDelete }
							>
								{ `Delete ${recordLabel}` }
							</Menu.Item>
						</Menu.Dropdown>
					</Menu>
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

			{ isShiftPopoverEvent(event) && shiftNote && (
				<Group>
					{ ownShift && <ClockShiftButton startsAt={ event.start } endsAt={ event.end } /> }
					<ShiftNoteButton
						shiftId={ shiftNote.id }
						noteStatus={ shiftNote.shift_note_status }
						notesAllowed={ shiftNote.shift_notes_allowed }
						canWrite={ shiftNoteWritable }
						onPress={ () => setNoteView(
							shiftNoteWritable && shiftNote.shift_notes_allowed && shiftNote.shift_note_status !== "submitted" ? "edit" : "view",
						) }
					/>
				</Group>
			) }
		</Stack>
	)
}
