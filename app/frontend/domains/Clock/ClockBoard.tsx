import { router } from "@inertiajs/react"
import { Alert, Badge, Button, Card, Group, Stack, Text, Textarea, Title } from "@mantine/core"
import { useEffect, useState } from "react"
import { useTranslation } from "react-i18next"

import { ClockIcon } from "@/components/Icons"
import { RecordFormPage } from "@/features"
import { Routes } from "@/lib"

import { ActiveClockCard } from "./ActiveClockCard"
import { ClockEntryRecord, ClockShiftRecord, MissedVisitRecord, registerClockServiceWorker, saveEmployeeNote } from "./clockApi"
import { ClockShiftCard } from "./ClockShiftCard"
import { formatClockTime } from "./clockTime"
import { MissedVisits } from "./MissedVisits"
import { saveOfflineShifts } from "./offlineQueue"
import { activeShiftId, offlineShifts, waitingPunches } from "./pendingPunches"
import { RejectedPunches } from "./RejectedPunches"
import { useClockPunches } from "./useClockPunches"

export interface ClockBoardProps {
	userId: string
	todayShifts: ClockShiftRecord[]
	activeEntry: ClockEntryRecord | null
	flaggedEntries: ClockEntryRecord[]
	missedVisits: MissedVisitRecord[]
	revisionReasons: string[]
	geofenceRadiusMeters: number
}

export function ClockBoard({
	userId,
	todayShifts,
	activeEntry,
	flaggedEntries,
	missedVisits,
	revisionReasons,
	geofenceRadiusMeters,
}: ClockBoardProps) {
	const { t } = useTranslation()
	const { punches, feedback, setFeedback, submittingShiftId, submitPunch, dismissPunch } = useClockPunches(userId)
	const [noteDrafts, setNoteDrafts] = useState<Record<string, string>>({})

	useEffect(registerClockServiceWorker, [])

	useEffect(() => {
		saveOfflineShifts(offlineShifts(todayShifts, userId)).catch(() => undefined)
	}, [todayShifts, userId])

	const waiting = waitingPunches(punches)
	const pendingCount = waiting.length
	// A real punch still on this device is better evidence than typed times, so it goes first.
	const reportableVisits = missedVisits.filter(visit => !waiting.some(punch => punch.shiftId === visit.id))
	const activeId = activeShiftId(activeEntry, punches)
	const activeServerEntry = activeEntry?.shift_id === activeId ? activeEntry : null
	const activeClientNames = activeServerEntry?.client_names
		?? todayShifts.find(shift => shift.id === activeId)?.client_names
		?? []

	const handleSaveNote = async (entryId: string) => {
		const draft = noteDrafts[entryId] ?? ""
		const response = await saveEmployeeNote(entryId, draft)
		if(response.status === "saved") {
			setFeedback({ tone: "info", message: t("views.evv.clock.note_saved") })
			router.reload()
		} else if(response.status === "rejected") {
			setFeedback({ tone: "error", message: response.error })
		} else {
			setFeedback({
				tone: "error",
				message: t(response.sessionExpired ? "views.evv.clock.session_expired" : "views.evv.clock.note_failed"),
			})
		}
	}

	const title = t("views.evv.clock.title")

	return (
		<RecordFormPage
			title={ title }
			breadcrumbs={ [{ title, href: Routes.clock() }] }
			description={ t("views.evv.clock.geofence_radius", { meters: geofenceRadiusMeters }) }
			icon={ <ClockIcon size={ 16 } /> }
			actions={ pendingCount > 0 && (
				<Badge color="yellow" variant="light">
					{ t("views.evv.clock.pending_sync", { count: pendingCount }) }
				</Badge>
			) }
		>
			<Stack gap="lg">
				{ feedback && (
					<Alert color={ feedback.tone === "error" ? "red" : "blue" }>
						{ feedback.message }
					</Alert>
				) }

				<RejectedPunches punches={ punches } onDismiss={ (punchId) => void dismissPunch(punchId) } />

				{ activeId && (
					<ActiveClockCard
						key={ activeId }
						clientNames={ activeClientNames }
						entry={ activeServerEntry }
						submitting={ submittingShiftId === activeId }
						onClockOut={ note => submitPunch("clock_out", activeId, note) }
					/>
				) }

				<Stack gap="sm">
					<Title order={ 4 }>{ t("views.evv.clock.today") }</Title>
					{ todayShifts.length === 0
						? (
							<Card withBorder padding="md">
								<Text size="sm" c="dimmed">{ t("views.evv.clock.no_shifts") }</Text>
							</Card>
						)
						: todayShifts.map(shift => (
							<ClockShiftCard
								key={ shift.id }
								shift={ shift }
								punches={ punches }
								isClockedInElsewhere={ activeId !== null }
								submitting={ submittingShiftId === shift.id }
								onClockIn={ () => void submitPunch("clock_in", shift.id) }
							/>
						)) }
				</Stack>

				<MissedVisits visits={ reportableVisits } revisionReasons={ revisionReasons } enteredBy="employee" />

				{ flaggedEntries.length > 0 && (
					<Stack gap="sm">
						<Title order={ 4 }>{ t("views.evv.clock.discrepancies") }</Title>
						{ flaggedEntries.map((entry) => (
							<Card key={ entry.id } withBorder padding="md">
								<Stack gap="xs">
									<Group justify="space-between">
										<Text fw={ 600 }>{ entry.client_names.join(", ") || t("views.evv.clock.shift") }</Text>
										<Badge color="yellow">{ t("views.evv.statuses.needs_review") }</Badge>
									</Group>
									<Text size="xs" c="dimmed">
										{ t("views.evv.scheduled_actual", {
											scheduled: `${formatClockTime(entry.scheduled_starts_at)} - ${formatClockTime(entry.scheduled_ends_at)}`,
											actual: `${formatClockTime(entry.clocked_in_at)} - ${formatClockTime(entry.clocked_out_at)}`,
										}) }
									</Text>
									<Textarea
										label={ t("views.evv.clock.explanation") }
										value={ noteDrafts[entry.id] ?? entry.employee_note ?? "" }
										onChange={ (event) => setNoteDrafts({ ...noteDrafts, [entry.id]: event.currentTarget.value }) }
									/>
									<Group justify="flex-end">
										<Button size="xs" variant="light" onClick={ () => void handleSaveNote(entry.id) }>
											{ t("views.evv.clock.save_explanation") }
										</Button>
									</Group>
								</Stack>
							</Card>
						)) }
					</Stack>
				) }
			</Stack>
		</RecordFormPage>
	)
}
