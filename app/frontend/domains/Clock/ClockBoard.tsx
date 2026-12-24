import { router } from "@inertiajs/react"
import { Alert, Badge, Button, Card, Group, Stack, Text, Textarea, Title } from "@mantine/core"
import { useCallback, useEffect, useState } from "react"
import { useTranslation } from "react-i18next"

import { ClockIcon } from "@/components/Icons"
import { RecordFormPage } from "@/features"
import { Routes } from "@/lib"

import { ClockEntryRecord, ClockShiftRecord, postClockPunch, registerClockServiceWorker, saveEmployeeNote } from "./clockApi"
import { enqueuePunch, flushPendingPunches, listPendingPunches, OfflinePunch } from "./offlineQueue"
import { captureCurrentPosition } from "./useGeolocation"

interface ClockBoardProps {
	todayShifts: ClockShiftRecord[]
	activeEntry: ClockEntryRecord | null
	flaggedEntries: ClockEntryRecord[]
	geofenceRadiusMeters: number
}

function formatClockTime(iso: string | null): string {
	if(!iso) return "-"
	return new Date(iso).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" })
}

export function ClockBoard({ todayShifts, activeEntry, flaggedEntries, geofenceRadiusMeters }: ClockBoardProps) {
	const { t } = useTranslation()
	const [submittingShiftId, setSubmittingShiftId] = useState<string | null>(null)
	const [feedback, setFeedback] = useState<{ tone: "info" | "error", message: string } | null>(null)
	const [pendingCount, setPendingCount] = useState(0)
	const [fallbackNote, setFallbackNote] = useState("")
	const [noteDrafts, setNoteDrafts] = useState<Record<string, string>>({})

	const syncOfflineQueue = useCallback(async () => {
		try {
			let sessionExpired = false
			const result = await flushPendingPunches(async (punch) => {
				const response = await postClockPunch(punch)
				if(response.status === "undelivered" && response.sessionExpired) sessionExpired = true
				return response.status === "saved"
			})
			setPendingCount(result.remaining)
			if(sessionExpired) {
				setFeedback({ tone: "error", message: t("views.evv.clock.session_expired_saved") })
			}
			if(result.synced > 0) {
				setFeedback({ tone: "info", message: t("views.evv.clock.synced", { count: result.synced }) })
				router.reload()
			}
		} catch{
			const pending = await listPendingPunches().catch(() => [])
			setPendingCount(pending.length)
		}
	}, [t])

	useEffect(() => {
		registerClockServiceWorker()
		const handleOnline = () => {
			void syncOfflineQueue()
		}
		const timer = window.setTimeout(() => {
			void syncOfflineQueue()
		}, 0)
		window.addEventListener("online", handleOnline)
		return () => {
			window.clearTimeout(timer)
			window.removeEventListener("online", handleOnline)
		}
	}, [syncOfflineQueue])

	const keepPunch = async (punch: OfflinePunch, feedbackWhenKept: { tone: "info" | "error", message: string }) => {
		try {
			await enqueuePunch(punch)
			const pending = await listPendingPunches()
			setPendingCount(pending.length)
			setFeedback(feedbackWhenKept)
		} catch{
			setFeedback({ tone: "error", message: t("views.evv.clock.punch_failed") })
		}
	}

	const submitPunch = async (action: "clock_in" | "clock_out", shiftId: string, clockEntryId?: string) => {
		setSubmittingShiftId(shiftId)
		setFeedback(null)

		const geo = await captureCurrentPosition()
		const punch: OfflinePunch = {
			id: `${action}:${shiftId}:${Date.now()}`,
			action,
			shiftId,
			clockEntryId,
			timestamp: new Date().toISOString(),
			latitude: geo.status === "ok" ? geo.fix.latitude : null,
			longitude: geo.status === "ok" ? geo.fix.longitude : null,
			accuracyMeters: geo.status === "ok" ? geo.fix.accuracyMeters : null,
			note: fallbackNote.trim() || undefined,
		}

		if(geo.status !== "ok") {
			setFeedback({ tone: "info", message: geo.message })
		}

		try {
			const response = await postClockPunch(punch)
			if(response.status === "saved") {
				setFallbackNote("")
				router.reload()
			} else if(response.status === "rejected") {
				setFeedback({ tone: "error", message: response.error })
			} else {
				await keepPunch(punch, response.sessionExpired
					? { tone: "error", message: t("views.evv.clock.session_expired_saved") }
					: { tone: "info", message: t("views.evv.clock.saved_offline") })
			}
		} catch{
			await keepPunch(punch, { tone: "info", message: t("views.evv.clock.saved_offline") })
		} finally {
			setSubmittingShiftId(null)
		}
	}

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

				{ activeEntry && (
					<Card withBorder padding="md">
						<Stack gap="sm">
							<Group justify="space-between">
								<Text fw={ 600 }>{ t("views.evv.clock.currently_clocked_in") }</Text>
								<Badge color="green">{ t("views.evv.clock.active") }</Badge>
							</Group>
							<Text size="sm">
								{ t("views.evv.clock.clients", { names: activeEntry.client_names.join(", ") || t("views.evv.clock.team_unassigned") }) }
							</Text>
							<Text size="sm" c="dimmed">
								{ t("views.evv.clock.clocked_in_at", { time: formatClockTime(activeEntry.clocked_in_at), geofence: t(`views.evv.geofence.${activeEntry.clock_in_geofence_status}`) }) }
							</Text>
							<Textarea
								label={ t("views.evv.clock.optional_note") }
								placeholder={ t("views.evv.clock.optional_note_placeholder") }
								value={ fallbackNote }
								onChange={ (event) => setFallbackNote(event.currentTarget.value) }
							/>
							<Button
								color="red"
								loading={ submittingShiftId === activeEntry.shift_id }
								onClick={ () => void submitPunch("clock_out", activeEntry.shift_id, activeEntry.id) }
							>
								{ t("views.evv.clock.clock_out") }
							</Button>
						</Stack>
					</Card>
				) }

				<Stack gap="sm">
					<Title order={ 4 }>{ t("views.evv.clock.today") }</Title>
					{ todayShifts.length === 0
						? (
							<Card withBorder padding="md">
								<Text size="sm" c="dimmed">{ t("views.evv.clock.no_shifts") }</Text>
							</Card>
						)
						: (
							todayShifts.map((shift) => {
								const entry = shift.clock_entry
								const canClockIn = !entry && !activeEntry

								return (
									<Card key={ shift.id } withBorder padding="md">
										<Group justify="space-between" align="flex-start">
											<Stack gap={ 4 }>
												<Text fw={ 600 }>
													{ formatClockTime(shift.starts_at) } - { formatClockTime(shift.ends_at) }
												</Text>
												<Text size="sm">
													{ shift.client_names.join(", ") || t("views.evv.no_client") }
													{ shift.service_type_name ? ` - ${shift.service_type_name}` : "" }
												</Text>
												{ entry && (
													<Text size="xs" c="dimmed">
														{ t("views.evv.clock.actual", { start: formatClockTime(entry.effective_starts_at), end: formatClockTime(entry.effective_ends_at), status: t(`views.evv.statuses.${entry.status}`) }) }
													</Text>
												) }
											</Stack>

											{ canClockIn && (
												<Button
													loading={ submittingShiftId === shift.id }
													onClick={ () => void submitPunch("clock_in", shift.id) }
												>
													{ t("views.evv.clock.clock_in") }
												</Button>
											) }
											{ entry && (
												<Badge color={ entry.status === "verified" ? "green" : entry.status === "needs_review" ? "yellow" : "blue" }>
													{ t(`views.evv.statuses.${entry.status}`) }
												</Badge>
											) }
										</Group>
									</Card>
								)
							})
						) }
				</Stack>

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
