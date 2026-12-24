import { router } from "@inertiajs/react"
import { Badge, Button, Card, Grid, Group, Select, Stack, Text, TextInput } from "@mantine/core"
import { useState } from "react"
import { useTranslation } from "react-i18next"

import { CheckIcon } from "@/components/Icons"
import { RecordFormPage } from "@/features"
import { Routes } from "@/lib"

import { ClockEntryRecord } from "./clockApi"

interface EvvReviewQueueProps {
	entries: ClockEntryRecord[]
	revisionReasons: string[]
}

function toLocalDateTimeInput(iso: string | null): string {
	if(!iso) return ""
	const date = new Date(iso)
	const pad = (value: number) => String(value).padStart(2, "0")
	return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`
}

function formatDateTime(iso: string | null): string {
	if(!iso) return "-"
	return new Date(iso).toLocaleString([], { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" })
}

export function EvvReviewQueue({ entries, revisionReasons }: EvvReviewQueueProps) {
	const { t } = useTranslation()
	const [drafts, setDrafts] = useState<Record<string, { start: string, end: string, reason: string }>>({})

	const getDraft = (entry: ClockEntryRecord) => {
		return drafts[entry.id] ?? {
			start: toLocalDateTimeInput(entry.effective_starts_at),
			end: toLocalDateTimeInput(entry.effective_ends_at),
			reason: entry.revision_reason_code ?? "",
		}
	}

	const updateDraft = (entry: ClockEntryRecord, patch: Partial<{ start: string, end: string, reason: string }>) => {
		const current = getDraft(entry)
		setDrafts({ ...drafts, [entry.id]: { ...current, ...patch } })
	}

	const handleReconcile = (entry: ClockEntryRecord) => {
		const draft = getDraft(entry)
		router.patch(Routes.reconcileEvvEntry(entry.id), {
			reconciled_starts_at: draft.start || undefined,
			reconciled_ends_at: draft.end || undefined,
			revision_reason_code: draft.reason || undefined,
			verify: true,
		})
	}

	const title = t("views.evv.review.title")

	return (
		<RecordFormPage
			title={ title }
			breadcrumbs={ [{ title, href: Routes.evvReview() }] }
			description={ t("views.evv.review.description") }
			icon={ <CheckIcon size={ 16 } /> }
		>
			<Stack gap="md">
				{ entries.length === 0
					? (
						<Card withBorder padding="md">
							<Text size="sm" c="dimmed">{ t("views.evv.review.empty") }</Text>
						</Card>
					)
					: (
						entries.map((entry) => {
							const draft = getDraft(entry)

							return (
								<Card key={ entry.id } withBorder padding="md">
									<Stack gap="sm">
										<Group justify="space-between">
											<div>
												<Text fw={ 600 }>{ entry.employee_name ?? t("views.evv.review.employee") }</Text>
												<Text size="sm" c="dimmed">{ entry.client_names.join(", ") || t("views.evv.no_client") }</Text>
											</div>
											<Group gap="xs">
												<Badge color={ entry.status === "clocked_in" ? "blue" : "yellow" }>
													{ t(`views.evv.statuses.${entry.status}`) }
												</Badge>
												<Badge variant="outline">
													{ t("views.evv.review.clock_in_geofence", { status: t(`views.evv.geofence.${entry.clock_in_geofence_status}`) }) }
													{ entry.clock_in_distance_m ? ` (${entry.clock_in_distance_m}m)` : "" }
												</Badge>
												{ entry.clock_out_geofence_status && (
													<Badge variant="outline">
														{ t("views.evv.review.clock_out_geofence", { status: t(`views.evv.geofence.${entry.clock_out_geofence_status}`) }) }
														{ entry.clock_out_distance_m ? ` (${entry.clock_out_distance_m}m)` : "" }
													</Badge>
												) }
											</Group>
										</Group>

										<Text size="xs" c="dimmed">
											{ t("views.evv.scheduled_actual", {
												scheduled: `${formatDateTime(entry.scheduled_starts_at)} - ${formatDateTime(entry.scheduled_ends_at)}`,
												actual: `${formatDateTime(entry.clocked_in_at)} - ${formatDateTime(entry.clocked_out_at)}`,
											}) }
											{ entry.variance_minutes !== null && ` ${t("views.evv.review.variance", { minutes: `${entry.variance_minutes > 0 ? "+" : ""}${entry.variance_minutes}` })}` }
										</Text>

										{ entry.employee_note && (
											<Text size="sm">
												{ t("views.evv.review.employee_note", { note: entry.employee_note }) }
											</Text>
										) }

										<Grid>
											<Grid.Col span={ { xs: 12, sm: 6, md: 4 } }>
												<TextInput
													type="datetime-local"
													label={ t("views.evv.review.reconciled_start") }
													value={ draft.start }
													onChange={ (event) => updateDraft(entry, { start: event.currentTarget.value }) }
												/>
											</Grid.Col>
											<Grid.Col span={ { xs: 12, sm: 6, md: 4 } }>
												<TextInput
													type="datetime-local"
													label={ t("views.evv.review.reconciled_end") }
													value={ draft.end }
													onChange={ (event) => updateDraft(entry, { end: event.currentTarget.value }) }
												/>
											</Grid.Col>
											<Grid.Col span={ { xs: 12, sm: 6, md: 4 } }>
												<Select
													label={ t("views.evv.review.revision_reason") }
													data={ revisionReasons }
													value={ draft.reason || null }
													onChange={ (value) => updateDraft(entry, { reason: value ?? "" }) }
													clearable
												/>
											</Grid.Col>
										</Grid>

										<Group justify="flex-end">
											<Button onClick={ () => handleReconcile(entry) }>
												{ t("views.evv.review.verify") }
											</Button>
										</Group>
									</Stack>
								</Card>
							)
						})
					) }
			</Stack>
		</RecordFormPage>
	)
}
