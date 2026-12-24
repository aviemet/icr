import { Badge, Group, SimpleGrid, Stack, Text } from "@mantine/core"
import { useTranslation } from "react-i18next"

import { Link, LinkList, LinkListItem, Section, Title } from "@/components"
import { CalendarIcon, ClockIcon, PeopleIcon, WarningTriangleIcon } from "@/components/Icons"
import { ShiftMedicationPanel, type ShiftMedicationActivity } from "@/domains/Shifts/ShiftMedicationPanel"
import { ShiftNoteView, type ShiftNoteContext } from "@/domains/Shifts/ShiftNoteView"
import { MetricLine, MetricTile, TeamMemberList, TeamMemberRow } from "@/features"
import { formatter, Routes } from "@/lib"
import { type ShiftNoteEntry } from "@/queries/shifts"

export interface ShiftShowDetails extends ShiftNoteContext {
	duration_hours: number
	support_contact_name: string | null
	pay_period_slug: string | null
	pay_period_starts_at: string | null
	pay_period_ends_at: string | null
	pay_period_access?: "period" | "employee_review" | null
	approved: boolean
	ihss: boolean
	mileage: number | null
}

export interface ShiftShowIncident {
	id: string
	category_name: string | null
	client_name: string | null
	occurred_at: string | null
	location: string | null
}

export interface ShiftShowHospitalVisit {
	id: string
	hospital_name: string
	reason: string | null
	client_name: string | null
	client_slug: string | null
	admitted_at: string | null
	discharged_at: string | null
}

export interface ShiftShowOverlappingEvent {
	id: string
	name: string | null
	category_name: string | null
	starts_at: string | null
	ends_at: string | null
	all_day: boolean
}

export interface ShiftShowBoardProps {
	shift: ShiftShowDetails
	shiftNotes: ShiftNoteEntry[]
	notesAllowed: boolean
	incidents: ShiftShowIncident[]
	hospitalVisits: ShiftShowHospitalVisit[]
	overlappingEvents: ShiftShowOverlappingEvent[]
	medicationActivity?: ShiftMedicationActivity | null
}

export function ShiftShowBoard({
	shift,
	shiftNotes,
	notesAllowed,
	incidents,
	hospitalVisits,
	overlappingEvents,
	medicationActivity,
}: ShiftShowBoardProps) {
	const { t } = useTranslation()

	const dateLabel = shift.starts_at ? formatter.datetime.dateShort(shift.starts_at) : ""
	const timeRange = shift.starts_at && shift.ends_at
		? `${formatter.datetime.timeShort(shift.starts_at)} - ${formatter.datetime.timeShort(shift.ends_at)}`
		: ""
	const dateParam = shift.starts_at ? formatter.datetime.dateUrl(shift.starts_at) : undefined
	const primaryClient = shift.clients[0]
	const calendarHref = primaryClient
		? `${Routes.scheduleClient(primaryClient.slug)}${dateParam ? `?date=${dateParam}&shift_id=${shift.id}` : ""}`
		: (shift.employee_slug
			? `${Routes.scheduleEmployee(shift.employee_slug)}${dateParam ? `?date=${dateParam}&shift_id=${shift.id}` : ""}`
			: undefined)

	const payPeriodHref = (() => {
		if(!shift.pay_period_slug) return undefined
		if(shift.pay_period_access === "period") return Routes.period(shift.pay_period_slug)
		if(shift.pay_period_access === "employee_review" && shift.employee_slug) {
			return Routes.periodEmployeeReview(shift.pay_period_slug, shift.employee_slug)
		}
		return undefined
	})()

	return (
		<Stack gap="md">
			<Section variant="panel">
				<Group justify="space-between" align="flex-start" wrap="wrap" gap="sm">
					<Stack gap={ 4 }>
						<Group gap="xs" align="center">
							<Title order={ 2 }>{ dateLabel || t("views.shifts.show.title") }</Title>
							{ shift.service_type_name && (
								<Badge variant="light">{ shift.service_type_name }</Badge>
							) }
						</Group>
						{ timeRange && (
							<Text size="sm" c="dimmed">
								{ timeRange } ({ shift.duration_hours }h)
							</Text>
						) }
					</Stack>

					{ calendarHref && (
						<Link href={ calendarHref } as="button" variant="light" size="xs">
							{ t("views.shifts.show.view_on_calendar") }
						</Link>
					) }
				</Group>
			</Section>

			<SimpleGrid cols={ { base: 1, md: 2 } } spacing="md">
				<MetricTile title={ t("views.shifts.show.people_title") } icon={ <PeopleIcon size={ 16 } /> }>
					<TeamMemberList>
						{ shift.employee_name && (
							<TeamMemberRow
								name={ shift.employee_name }
								role={ t("views.shifts.show.employee") }
								avatarColor="brand"
								href={ shift.employee_slug ? Routes.employee(shift.employee_slug) : undefined }
							/>
						) }
						{ shift.support_contact_name && (
							<TeamMemberRow
								name={ shift.support_contact_name }
								role={ t("views.shifts.show.support_contact") }
								avatarColor="gray"
							/>
						) }
						{ shift.clients.map((client) => (
							<TeamMemberRow
								key={ client.id }
								name={ client.name }
								role={ t("views.shifts.show.client") }
								avatarColor="teal"
								href={ Routes.client(client.slug) }
							/>
						)) }
					</TeamMemberList>
				</MetricTile>

				<MetricTile title={ t("views.shifts.show.payroll_title") } icon={ <ClockIcon size={ 16 } /> }>
					<MetricLine
						label={ t("views.shifts.show.duration") }
						value={ <Text size="sm">{ shift.duration_hours }h</Text> }
					/>
					<MetricLine
						label={ t("views.shifts.show.approval_status") }
						value={ (
							<Badge size="sm" variant="light" color={ shift.approved ? "green" : "gray" }>
								{ shift.approved ? t("views.shifts.show.approved") : t("views.shifts.show.unapproved") }
							</Badge>
						) }
					/>
					{ shift.pay_period_slug && (
						<MetricLine
							label={ t("views.shifts.show.pay_period") }
							value={ (
								<Text size="sm">
									{ shift.pay_period_starts_at && shift.pay_period_ends_at
										? `${formatter.datetime.dateShort(shift.pay_period_starts_at)} - ${formatter.datetime.dateShort(shift.pay_period_ends_at)}`
										: shift.pay_period_slug }
								</Text>
							) }
							href={ payPeriodHref }
						/>
					) }
					{ shift.ihss && (
						<MetricLine
							label={ t("views.shifts.show.ihss") }
							value={ <Badge size="sm" variant="light" color="blue">IHSS</Badge> }
						/>
					) }
					{ shift.mileage !== null && shift.mileage > 0 && (
						<MetricLine
							label={ t("views.shifts.show.mileage") }
							value={ <Text size="sm">{ shift.mileage }</Text> }
						/>
					) }
				</MetricTile>
			</SimpleGrid>

			{ (notesAllowed || shiftNotes.some(entry => Boolean(entry.shift_note.id) || Boolean(entry.legacy_note))) && (
				<ShiftNoteView shift={ shift } entries={ shiftNotes } />
			) }

			{ medicationActivity && <ShiftMedicationPanel activity={ medicationActivity } /> }

			<SimpleGrid cols={ { base: 1, md: 3 } } spacing="md">
				<MetricTile
					title={ t("views.shifts.show.incidents_title") }
					icon={ <WarningTriangleIcon size={ 16 } /> }
					tone={ incidents.length > 0 ? "alert" : undefined }
				>
					{ incidents.length === 0
						? <Text size="sm" c="dimmed">{ t("views.shifts.show.incidents_empty") }</Text>
						: (
							<LinkList>
								{ incidents.map((incident) => (
									<LinkListItem key={ incident.id } href={ Routes.incidentReport(incident.id) }>
										<span>{ incident.category_name || t("views.shifts.show.incident_fallback") }</span>
										<Text size="xs" c="dimmed">
											{ [
												incident.client_name,
												incident.occurred_at ? formatter.datetime.timeShort(incident.occurred_at) : null,
											].filter(Boolean).join(" - ") }
										</Text>
									</LinkListItem>
								)) }
							</LinkList>
						) }
				</MetricTile>

				<MetricTile title={ t("views.shifts.show.hospital_visits_title") } icon={ <WarningTriangleIcon size={ 16 } /> }>
					{ hospitalVisits.length === 0
						? <Text size="sm" c="dimmed">{ t("views.shifts.show.hospital_visits_empty") }</Text>
						: (
							<LinkList>
								{ hospitalVisits.map((visit) => (
									<LinkListItem
										key={ visit.id }
										href={ visit.client_slug ? Routes.client(visit.client_slug) : undefined }
									>
										<span>{ visit.hospital_name }</span>
										<Text size="xs" c="dimmed">
											{ [
												visit.client_name,
												visit.reason,
											].filter(Boolean).join(" - ") }
										</Text>
									</LinkListItem>
								)) }
							</LinkList>
						) }
				</MetricTile>

				<MetricTile title={ t("views.shifts.show.overlapping_events_title") } icon={ <CalendarIcon size={ 16 } /> }>
					{ overlappingEvents.length === 0
						? <Text size="sm" c="dimmed">{ t("views.shifts.show.overlapping_events_empty") }</Text>
						: (
							<LinkList>
								{ overlappingEvents.map((event) => (
									<LinkListItem key={ event.id }>
										<span>{ event.name || event.category_name || t("views.shifts.show.event_fallback") }</span>
										<Text size="xs" c="dimmed">
											{ event.all_day
												? t("views.shifts.show.all_day")
												: (event.starts_at && event.ends_at
													? `${formatter.datetime.timeShort(event.starts_at)} - ${formatter.datetime.timeShort(event.ends_at)}`
													: "") }
										</Text>
									</LinkListItem>
								)) }
							</LinkList>
						) }
				</MetricTile>
			</SimpleGrid>
		</Stack>
	)
}
