import { router } from "@inertiajs/react"
import { useQuery } from "@tanstack/react-query"
import axios, { isAxiosError } from "axios"
import { useState } from "react"
import { useTranslation } from "react-i18next"

import { Box, Button, Group, Link, Stack, Text, Title } from "@/components"
import { Textarea } from "@/components/Inputs"
import { FormBand, FormBandStack } from "@/features"
import { Routes, assertStatus, formatter, HTTP_STATUS } from "@/lib"

import { ApproveConflictRow, type TimeOffConflict } from "./ApproveConflictRow"

type TimeOffRequestRow = Schema.TimeOffRequestsIndex

export interface TimeOffReviewBoardProps {
	timeOffRequest: TimeOffRequestRow
	canApprove: boolean
}

async function fetchConflicts(requestId: string): Promise<TimeOffConflict[]> {
	const response = await axios.get(Routes.conflictsTimeOffRequest(requestId))
	assertStatus(response, HTTP_STATUS.OK)
	const payload = response.data as { conflicts: TimeOffConflict[] }
	return payload.conflicts
}

export function TimeOffReviewBoard({
	timeOffRequest,
	canApprove,
}: TimeOffReviewBoardProps) {
	const { t } = useTranslation()
	const [reviewNote, setReviewNote] = useState("")
	const [actionError, setActionError] = useState<string | null>(null)
	const [approving, setApproving] = useState(false)
	const [denying, setDenying] = useState(false)
	const pending = timeOffRequest.status === "pending"
	const loadConflicts = canApprove && pending

	const conflictsQuery = useQuery({
		queryKey: ["time_off_request_conflicts", timeOffRequest.id],
		queryFn: () => fetchConflicts(timeOffRequest.id),
		enabled: loadConflicts,
	})

	const conflicts = conflictsQuery.data ?? []
	const loadingConflicts = conflictsQuery.isFetching
	const loadError = conflictsQuery.error
		? (isAxiosError(conflictsQuery.error)
			? String(conflictsQuery.error.message)
			: String(conflictsQuery.error))
		: null
	const error = actionError ?? loadError

	const kindLabel = timeOffRequest.kind === "sick"
		? t("views.time_off.index.kind_sick")
		: t("views.time_off.index.kind_pto")

	const handleApprove = () => {
		if(!canApprove || !pending || conflicts.length > 0) return

		setApproving(true)
		router.post(
			Routes.approveTimeOffRequest(timeOffRequest.id),
			{ time_off_request: { review_note: reviewNote } },
			{ onFinish: () => setApproving(false) },
		)
	}

	const handleDeny = () => {
		if(!canApprove || !pending) return

		setDenying(true)
		router.post(
			Routes.denyTimeOffRequest(timeOffRequest.id),
			{ time_off_request: { review_note: reviewNote } },
			{ onFinish: () => setDenying(false) },
		)
	}

	return (
		<FormBandStack>
			<FormBand title={ t("views.time_off.index.review_title") }>
				<Stack gap="md">
					<Box>
						<Title order={ 4 }>
							{ timeOffRequest.employee?.full_name
								?? timeOffRequest.employee?.name
								?? t("views.time_off.index.employee") }
						</Title>
						<Text size="sm" mt={ 4 }>
							{ kindLabel }
							{ " · " }
							{ formatter.number.decimal(Number(timeOffRequest.hours), 2) }
							{ " " }
							{ t("views.time_off.index.hours").toLowerCase() }
							{ " · " }
							{ formatter.number.decimal(Number(timeOffRequest.hours_per_day), 2) }
							{ " " }
							{ t("views.time_off.index.hours_per_day").toLowerCase() }
						</Text>
						<Text size="sm" c="dimmed" mt={ 4 }>
							{ formatter.datetime.dateTimeShort(timeOffRequest.starts_at) }
							{ " - " }
							{ formatter.datetime.dateTimeShort(timeOffRequest.ends_at) }
						</Text>
					</Box>

					{ loadConflicts && (
						<Stack gap="sm">
							<Title order={ 5 }>{ t("views.time_off.index.conflicts_title") }</Title>
							{ loadingConflicts && (
								<Text size="sm" c="dimmed">
									{ t("views.time_off.index.approve_modal_loading") }
								</Text>
							) }
							{ error && (
								<Text size="sm" c="red">{ error }</Text>
							) }
							{ !loadingConflicts && conflicts.length === 0 && !error && (
								<Text size="sm">{ t("views.time_off.index.approve_modal_clear") }</Text>
							) }
							{ !loadingConflicts && conflicts.length > 0 && (
								<>
									<Text size="sm">
										{ t("views.time_off.index.approve_modal_description") }
									</Text>
									{ conflicts.map(conflict => (
										<ApproveConflictRow
											key={ conflict.shift_id }
											conflict={ conflict }
											onResolved={ () => {
												setActionError(null)
												void conflictsQuery.refetch()
											} }
											onError={ setActionError }
										/>
									)) }
								</>
							) }
						</Stack>
					) }

					{ canApprove && pending && (
						<>
							<Box maw={ 480 }>
								<Textarea
									label={ t("views.time_off.index.review_note") }
									value={ reviewNote }
									onChange={ event => setReviewNote(event.currentTarget.value) }
									minRows={ 2 }
								/>
							</Box>
							<Group gap="sm">
								<Button
									variant="filled"
									disabled={ loadingConflicts || conflicts.length > 0 || !!error }
									loading={ approving }
									onClick={ handleApprove }
								>
									{ t("views.time_off.index.approve") }
								</Button>
								<Button
									variant="default"
									loading={ denying }
									disabled={ approving }
									onClick={ handleDeny }
								>
									{ t("views.time_off.index.deny") }
								</Button>
								<Link
									as="button"
									href={ Routes.pendingTimeOffRequests() }
									buttonProps={ { variant: "subtle" } }
								>
									{ t("views.common.actions.cancel") }
								</Link>
							</Group>
						</>
					) }

					{ !(canApprove && pending) && (
						<Link href={ Routes.pendingTimeOffRequests() }>
							{ t("views.time_off.index.back_pending") }
						</Link>
					) }
				</Stack>
			</FormBand>
		</FormBandStack>
	)
}
