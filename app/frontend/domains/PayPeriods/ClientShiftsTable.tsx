import { router } from "@inertiajs/react"
import { useModals } from "@mantine/modals"
import { useMemo } from "react"
import { useTranslation } from "react-i18next"

import { Badge, Button, Group, Section, Stack, Text } from "@/components"
import { type IhssToggleDelta } from "@/domains/TimeSheets/ihssToggle"
import { ReviewTable } from "@/domains/TimeSheets/ReviewTable"
import { confirmBusyAction } from "@/features"
import { Routes } from "@/lib"

import {
	type ClientPeriodEmployee,
	shiftsForEmployee,
} from "./clientShiftEmployees"

interface ClientShiftsTableProps {
	payPeriodId: string
	payPeriodSlug: string
	clientId: string
	clientSlug: string
	employees: ClientPeriodEmployee[]
	selectedEmployeeId: string | null
	shifts: Schema.ShiftsReview[]
	shiftExceptionReasons: Record<string, string[]>
	shiftOtHours: Record<string, number>
	canFacilitatorApprove: boolean
	canEditTimes: boolean
	showIhss?: boolean
	canEditIhss?: boolean
	ihssAppliedHoursByOccurrence?: Record<string, number>
	ihssRemaining?: number
	onIhssToggle?: (delta: IhssToggleDelta) => void
	panelClassName?: string
}

export function ClientShiftsTable({
	payPeriodId,
	payPeriodSlug,
	clientId,
	clientSlug,
	employees,
	selectedEmployeeId,
	shifts,
	shiftExceptionReasons,
	shiftOtHours,
	canFacilitatorApprove,
	canEditTimes,
	showIhss = false,
	canEditIhss = false,
	ihssAppliedHoursByOccurrence = {},
	ihssRemaining = 0,
	onIhssToggle,
	panelClassName,
}: ClientShiftsTableProps) {
	const { t } = useTranslation()
	const modals = useModals()
	const selectedEmployee = employees.find(employee => employee.id === selectedEmployeeId) ?? null
	const selectedShifts = useMemo(
		() => shiftsForEmployee(shifts, selectedEmployeeId),
		[shifts, selectedEmployeeId],
	)
	const pendingApprovals = selectedShifts
		.filter(shift => !shift.facilitator_approved_at)
		.map(shift => ({
			shift_id: shift.shift_id,
			occurrence_starts_at: shift.occurrence_starts_at
				? new Date(String(shift.occurrence_starts_at)).toISOString()
				: new Date(String(shift.starts_at)).toISOString(),
		}))
	const pendingCount = pendingApprovals.length
	const reloadHref = Routes.clientPeriod(payPeriodSlug, clientSlug)

	if(employees.length === 0) {
		return (
			<Section variant="panel" className={ panelClassName }>
				<Text size="sm" c="dimmed">
					{ t("views.pay_periods.client_show.no_employees") }
				</Text>
			</Section>
		)
	}

	if(!selectedEmployee) {
		return (
			<Section variant="panel" className={ panelClassName }>
				<Text size="sm" c="dimmed">
					{ t("views.pay_periods.client_show.employee_placeholder") }
				</Text>
			</Section>
		)
	}

	return (
		<Section variant="panel" className={ panelClassName }>
			<Stack gap="md">
				<Group justify="space-between" gap="sm" wrap="wrap" align="center">
					<Group gap="sm" wrap="wrap" align="center">
						<Badge variant="light" color={ pendingCount === 0 ? "green" : "yellow" }>
							{ pendingCount === 0
								? t("views.pay_periods.clients.status_reviewed")
								: t("views.pay_periods.clients.status_pending") }
						</Badge>
						<Text size="sm" c="dimmed">
							{ t("views.pay_periods.client_show.pending_count", { count: pendingCount }) }
						</Text>
					</Group>
					{ canFacilitatorApprove && pendingCount > 0 && (
						<Button
							variant="filled"
							size="sm"
							onClick={ () => {
								confirmBusyAction({
									modals,
									title: t("views.pay_periods.client_show.approve_all_title"),
									children: (
										<Text size="sm">
											{ t("views.pay_periods.client_show.approve_all_body") }
										</Text>
									),
									confirmLabel: t("views.pay_periods.client_show.approve_all_confirm"),
									cancelLabel: t("views.pay_periods.client_show.approve_all_cancel"),
									confirmColor: "blue",
									run: async () => {
										await new Promise<void>((resolve, reject) => {
											router.post(Routes.bulkApproveShifts(), {
												approvals: pendingApprovals,
												pay_period_id: payPeriodId,
												client_id: clientId,
											}, {
												preserveState: true,
												preserveScroll: true,
												onSuccess: () => resolve(),
												onError: () => reject(new Error("approve all failed")),
											})
										})
									},
								})
							} }
						>
							{ t("views.pay_periods.client_show.approve_all_pending") }
						</Button>
					) }
				</Group>

				<ReviewTable
					key={ selectedEmployee.id }
					shifts={ selectedShifts }
					shiftExceptionReasons={ shiftExceptionReasons }
					shiftOtHours={ shiftOtHours }
					canEditTimes={ canEditTimes }
					employeeId={ selectedEmployee.id }
					employeeSlug={ selectedEmployee.slug }
					payPeriodId={ payPeriodId }
					payPeriodSlug={ payPeriodSlug }
					clientId={ clientId }
					reloadHref={ reloadHref }
					showClientColumn={ false }
					canFacilitatorApprove={ canFacilitatorApprove }
					showIhss={ showIhss }
					canEditIhss={ canEditIhss }
					ihssAppliedHoursByOccurrence={ ihssAppliedHoursByOccurrence }
					ihssRemainingByClient={ { [clientId]: ihssRemaining } }
					onIhssToggle={ onIhssToggle }
				/>
			</Stack>
		</Section>
	)
}
