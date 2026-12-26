import { router } from "@inertiajs/react"
import { Badge, Button, Card, Grid, Group, Select, Stack, Text, TextInput } from "@mantine/core"
import { useState } from "react"
import { useTranslation } from "react-i18next"

import { Routes } from "@/lib"

import { ClockEntryRecord } from "./clockApi"
import { formatClockDateTime, toLocalDateTimeInput } from "./clockTime"

interface EvvReviewCardProps {
	entry: ClockEntryRecord
	revisionReasons: string[]
}

export function EvvReviewCard({ entry, revisionReasons }: EvvReviewCardProps) {
	const { t } = useTranslation()
	const recordedStart = toLocalDateTimeInput(entry.effective_starts_at)
	const recordedEnd = toLocalDateTimeInput(entry.effective_ends_at)
	const [adjusting, setAdjusting] = useState(false)
	const [processing, setProcessing] = useState(false)
	const [start, setStart] = useState(recordedStart)
	const [end, setEnd] = useState(recordedEnd)
	const [reason, setReason] = useState(entry.revision_reason_code)

	const isComplete = entry.effective_starts_at !== null && entry.effective_ends_at !== null
	const isManual = entry.clock_in_source === "manual"
	const timesChanged = start !== recordedStart || end !== recordedEnd
	const canSave = timesChanged && start !== "" && end !== "" && Boolean(reason)

	const reconcile = (changes: Record<string, string>) => {
		router.patch(Routes.reconcileEvvEntry(entry.id), { ...changes, verify: true }, {
			preserveScroll: true,
			onStart: () => setProcessing(true),
			onFinish: () => setProcessing(false),
		})
	}

	const handleSaveAdjustment = () => {
		// Only edited times are sent, so an untouched one keeps its recorded seconds.
		reconcile({
			...(start !== recordedStart ? { reconciled_starts_at: new Date(start).toISOString() } : {}),
			...(end !== recordedEnd ? { reconciled_ends_at: new Date(end).toISOString() } : {}),
			revision_reason_code: reason ?? "",
		})
	}

	return (
		<Card withBorder padding="md">
			<Stack gap="sm">
				<Group justify="space-between">
					<div>
						<Text fw={ 600 }>{ entry.employee_name ?? t("views.evv.review.employee") }</Text>
						<Text size="sm" c="dimmed">{ entry.client_names.join(", ") || t("views.evv.no_client") }</Text>
					</div>
					<Group gap="xs">
						<Badge color={ entry.status === "verified" ? "green" : entry.status === "clocked_in" ? "blue" : "yellow" }>
							{ t(`views.evv.statuses.${entry.status}`) }
						</Badge>
						{ !isManual && (
							<Badge variant="outline">
								{ t("views.evv.review.clock_in_geofence", { status: t(`views.evv.geofence.${entry.clock_in_geofence_status}`) }) }
								{ entry.clock_in_distance_m ? ` (${entry.clock_in_distance_m}m)` : "" }
							</Badge>
						) }
						{ !isManual && entry.clock_out_geofence_status && (
							<Badge variant="outline">
								{ t("views.evv.review.clock_out_geofence", { status: t(`views.evv.geofence.${entry.clock_out_geofence_status}`) }) }
								{ entry.clock_out_distance_m ? ` (${entry.clock_out_distance_m}m)` : "" }
							</Badge>
						) }
					</Group>
				</Group>

				<Text size="xs" c="dimmed">
					{ t("views.evv.scheduled_actual", {
						scheduled: `${formatClockDateTime(entry.scheduled_starts_at)} - ${formatClockDateTime(entry.scheduled_ends_at)}`,
						actual: `${formatClockDateTime(entry.clocked_in_at)} - ${formatClockDateTime(entry.clocked_out_at)}`,
					}) }
					{ entry.variance_minutes !== null && ` ${t("views.evv.review.variance", { minutes: `${entry.variance_minutes > 0 ? "+" : ""}${entry.variance_minutes}` })}` }
				</Text>

				{ entry.review_reasons.length > 0 && (
					<Group gap="xs">
						{ entry.review_reasons.map(code => (
							<Badge key={ code } color="yellow" variant="light">{ t(`views.evv.reasons.${code}`) }</Badge>
						)) }
					</Group>
				) }

				{ entry.revision_reason_code && (
					<Text size="sm">{ t("views.evv.review.reason", { reason: entry.revision_reason_code }) }</Text>
				) }

				{ entry.employee_note && (
					<Text size="sm">{ t("views.evv.review.employee_note", { note: entry.employee_note }) }</Text>
				) }

				{ !isComplete && !adjusting && (
					<Text size="sm">{ t("views.evv.review.needs_end") }</Text>
				) }

				{ adjusting && (
					<Grid>
						<Grid.Col span={ { xs: 12, sm: 6, md: 4 } }>
							<TextInput
								type="datetime-local"
								label={ t("views.evv.review.reconciled_start") }
								value={ start }
								onChange={ (event) => setStart(event.currentTarget.value) }
							/>
						</Grid.Col>
						<Grid.Col span={ { xs: 12, sm: 6, md: 4 } }>
							<TextInput
								type="datetime-local"
								label={ t("views.evv.review.reconciled_end") }
								value={ end }
								onChange={ (event) => setEnd(event.currentTarget.value) }
							/>
						</Grid.Col>
						<Grid.Col span={ { xs: 12, sm: 6, md: 4 } }>
							<Select
								label={ t("views.evv.review.revision_reason") }
								data={ revisionReasons }
								value={ reason }
								onChange={ setReason }
							/>
						</Grid.Col>
					</Grid>
				) }

				<Group justify="flex-end">
					{ adjusting
						? (
							<>
								<Button variant="default" onClick={ () => setAdjusting(false) }>
									{ t("views.evv.review.cancel") }
								</Button>
								<Button disabled={ !canSave } loading={ processing } onClick={ handleSaveAdjustment }>
									{ t("views.evv.review.save_adjustment") }
								</Button>
							</>
						)
						: (
							<>
								<Button variant="default" onClick={ () => setAdjusting(true) }>
									{ t("views.evv.review.adjust") }
								</Button>
								{ isComplete && entry.status !== "verified" && (
									<Button loading={ processing } onClick={ () => reconcile({}) }>
										{ t("views.evv.review.approve") }
									</Button>
								) }
							</>
						) }
				</Group>
			</Stack>
		</Card>
	)
}
