import axios, { isAxiosError } from "axios"
import { useState } from "react"
import { useTranslation } from "react-i18next"

import { Button, Group, Stack, Text } from "@/components"
import { Select } from "@/components/Inputs"
import { Routes, assertStatus, formatter, HTTP_STATUS } from "@/lib"

export interface TimeOffConflictEmployee {
	id: string
	name: string
}

export interface TimeOffConflict {
	calendar_event_id: string
	shift_id: string
	name: string
	starts_at: string
	ends_at: string
	client_names: string[]
	eligible_employees: TimeOffConflictEmployee[]
}

export interface ApproveConflictRowProps {
	conflict: TimeOffConflict
	onResolved: () => void
	onError: (message: string) => void
}

function axiosErrorMessage(error: unknown): string {
	if(!isAxiosError(error)) return String(error)

	const data = error.response?.data
	if(data && typeof data === "object" && "errors" in data) {
		const errors = data.errors
		if(errors && typeof errors === "object") {
			const record = errors as Record<string, unknown>
			const base = record.base ?? record["shift.base"] ?? record.scheduling_explanation
			if(base !== undefined && base !== null) return String(base)
		}
	}

	return String(error.message)
}

export function ApproveConflictRow({
	conflict,
	onResolved,
	onError,
}: ApproveConflictRowProps) {
	const { t } = useTranslation()
	const [employeeId, setEmployeeId] = useState<string | null>(null)
	const [busy, setBusy] = useState(false)

	const employeeOptions = conflict.eligible_employees.map(employee => ({
		value: employee.id,
		label: employee.name,
	}))

	const handleDelete = async () => {
		setBusy(true)
		try {
			const response = await axios.delete(Routes.apiCalendarEvent(conflict.calendar_event_id))
			assertStatus(response, HTTP_STATUS.NO_CONTENT)
			onResolved()
		} catch (error) {
			onError(axiosErrorMessage(error))
		} finally {
			setBusy(false)
		}
	}

	const handleReassign = async () => {
		if(!employeeId) return

		setBusy(true)
		try {
			const response = await axios.patch(Routes.apiCalendarEvent(conflict.calendar_event_id), {
				calendar_event: {
					shift_attributes: { employee_id: employeeId },
					scheduling_explanation: t("views.time_off.index.approve_modal_reassign_explanation"),
				},
				scheduling_explanation: t("views.time_off.index.approve_modal_reassign_explanation"),
			})
			assertStatus(response, [HTTP_STATUS.OK, HTTP_STATUS.CREATED])
			onResolved()
		} catch (error) {
			onError(axiosErrorMessage(error))
		} finally {
			setBusy(false)
		}
	}

	return (
		<Stack gap="xs" p="sm" style={ { border: "1px solid var(--mantine-color-default-border)", borderRadius: 8 } }>
			<Text size="sm" fw={ 600 }>{ conflict.name }</Text>
			<Text size="sm">
				{ formatter.datetime.dateTimeShort(conflict.starts_at) }
				{ " - " }
				{ formatter.datetime.timeLong(conflict.ends_at) }
			</Text>
			<Text size="sm" c="dimmed">
				{ conflict.client_names.length > 0
					? t("views.time_off.index.approve_modal_conflict_clients", {
						clients: conflict.client_names.join(", "),
					})
					: t("views.time_off.index.approve_modal_no_clients") }
			</Text>
			<Group align="flex-end" gap="xs" wrap="wrap">
				{ employeeOptions.length > 0 && (
					<>
						<Select
							label={ t("views.time_off.index.approve_modal_select_employee") }
							options={ employeeOptions }
							value={ employeeId }
							onChange={ setEmployeeId }
							searchable
							clearable
							style={ { minWidth: 200, flex: 1 } }
						/>
						<Button
							size="xs"
							variant="default"
							disabled={ !employeeId || busy }
							loading={ busy }
							onClick={ () => { void handleReassign() } }
						>
							{ t("views.time_off.index.approve_modal_reassign") }
						</Button>
					</>
				) }
				<Button
					size="xs"
					variant="subtle"
					color="red"
					disabled={ busy }
					loading={ busy }
					onClick={ () => { void handleDelete() } }
				>
					{ t("views.time_off.index.approve_modal_delete") }
				</Button>
			</Group>
		</Stack>
	)
}
