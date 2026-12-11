import dayjs from "dayjs"
import { useTranslation } from "react-i18next"

import {
	Box,
	Section,
	Stack,
	Table,
	Text,
	Title,
} from "@/components"
import { MetricTile, SummaryReadout, SummaryReadoutRow } from "@/features"
import * as classes from "@/features/RecordShow/BoardPrimitives.css"
import { formatter } from "@/lib"

import { AdjustmentForm } from "./AdjustmentForm"
import { payrollDueDateLabel } from "./dueDateLabel"
import { PeriodShell } from "./PeriodShell"
import { WorkQueue } from "./WorkQueue"

interface EmployeeHoursMap {
	regular_hours?: number
	ot_hours?: number
	double_time_hours?: number
	ihss_hours?: number
	company_hours?: number
}

interface EmployeeExceptionsMap {
	exception_count?: number
}

interface UnreviewedShiftRow {
	id: string
	starts_at?: string
	client_names: string[]
}

interface PayrollIndexSummary {
	total_count: number
	approved_count: number
	pending_count: number
	flagged_count: number
	facilitator_pending_shift_count?: number
}

interface AdjustmentRow {
	id: string
	reason: string
	change_set: Record<string, unknown>
	user_id: string
	employee_id?: string
	timesheet_id?: string
	created_at: string
}

type FinalizeBlockedReason =
	| "already_finalized"
	| "before_period_end"
	| "pending_approvals"
	| "not_calculated"
	| null

export interface PeriodShowBoardProps {
	pay_period: Schema.PayPeriod
	period_dates: [string, string]
	payroll_due_date: string
	run_status?: string
	finalized: boolean
	can_approve: boolean
	can_finalize: boolean
	can_calculate?: boolean
	finalize_blocked_reason: FinalizeBlockedReason
	can_export: boolean
	can_view_ihss?: boolean
	calculation_invalidated?: boolean
	ihss_assignment_mode?: string
	timesheet_ids_by_employee: Record<string, string>
	approved_at_by_employee: Record<string, string>
	employee_exceptions: Record<string, EmployeeExceptionsMap>
	facilitator_shift_count_by_employee?: Record<string, number>
	facilitator_reviewed_shift_count_by_employee?: Record<string, number>
	unreviewed_shifts_by_timesheet?: Record<string, UnreviewedShiftRow[]>
	summary: PayrollIndexSummary
	employees: Schema.EmployeesPersisted[]
	employee_hours: Record<string, EmployeeHoursMap>
	adjustments: AdjustmentRow[]
	pagination: Schema.Pagination
}

export function PeriodShowBoard({
	pay_period,
	period_dates,
	payroll_due_date,
	run_status,
	finalized,
	can_approve,
	can_finalize,
	can_calculate = false,
	finalize_blocked_reason,
	can_export,
	can_view_ihss = false,
	calculation_invalidated = false,
	ihss_assignment_mode = "shift",
	timesheet_ids_by_employee = {},
	approved_at_by_employee = {},
	employee_exceptions = {},
	facilitator_shift_count_by_employee = {},
	facilitator_reviewed_shift_count_by_employee = {},
	unreviewed_shifts_by_timesheet = {},
	summary,
	employees,
	employee_hours,
	adjustments = [],
	pagination,
}: PeriodShowBoardProps) {
	const { t } = useTranslation()
	const payPeriodId = pay_period.id
	const payPeriodSlug = pay_period.slug
	const approvedCount = summary?.approved_count ?? 0
	const totalCount = summary?.total_count ?? employees.length
	const pendingCount = summary?.pending_count ?? 0
	const flaggedCount = summary?.flagged_count ?? 0
	const resolvedRunStatus = run_status || (finalized ? "finalized" : "open")
	const overtimeHours = Object.values(employee_hours).reduce(
		(sum, hours) => sum + (hours.ot_hours ?? 0) + (hours.double_time_hours ?? 0),
		0,
	)
	const dueInDays = payroll_due_date
		? dayjs(payroll_due_date).startOf("day").diff(dayjs().startOf("day"), "day")
		: 0
	const pendingTone = pendingCount > 0 ? "alert" : "default"
	const flaggedTone = flaggedCount > 0 ? "alert" : "default"
	const showIhssTab = can_view_ihss && ihss_assignment_mode === "period"

	return (
		<PeriodShell
			payPeriodSlug={ payPeriodSlug }
			periodDates={ period_dates }
			runStatus={ resolvedRunStatus }
			activeTab="employees"
			canViewEmployees
			canViewIhss={ showIhssTab }
			calculationInvalidated={ calculation_invalidated }
			canCalculate={ can_calculate }
			canFinalize={ can_finalize }
			canExport={ can_export }
			finalizeBlockedReason={ finalize_blocked_reason }
			approvedCount={ approvedCount }
			totalCount={ totalCount }
			finalizedAt={ finalized && pay_period.finalized_at
				? String(pay_period.finalized_at)
				: null }
			payrollDueDateLabel={ finalized
				? null
				: payrollDueDateLabel(dueInDays, t, {
					dueInDays: "views.timesheets.index.due_in_days",
					overdueByDays: "views.timesheets.index.overdue_by_days",
				}) }
		>
			<MetricTile title={ t("views.pay_periods.index.summary.title") }>
				<SummaryReadout>
					<SummaryReadoutRow
						label={ t("views.pay_periods.index.summary.pending") }
						value={ pendingCount }
						alert={ pendingTone === "alert" }
					/>
					<SummaryReadoutRow
						label={ t("views.pay_periods.index.summary.flagged") }
						value={ flaggedCount }
						alert={ flaggedTone === "alert" }
					/>
					<SummaryReadoutRow
						label={ t("views.pay_periods.index.summary.overtime") }
						value={ t("views.timesheets.index.summary_hours", { count: overtimeHours }) }
					/>
					<SummaryReadoutRow
						label={ t("views.pay_periods.index.summary.approved_label") }
						value={ t("views.pay_periods.index.summary.approved", {
							approved: approvedCount,
							total: totalCount,
						}) }
					/>
				</SummaryReadout>
			</MetricTile>

			<Section variant="panel" className={ classes.panel }>
				<Table.Provider selectable model="employees">
					<WorkQueue
						payPeriodId={ payPeriodId }
						payPeriodSlug={ payPeriodSlug }
						employees={ employees }
						employeeHours={ employee_hours }
						canApprove={ can_approve }
						timesheetIdsByEmployee={ timesheet_ids_by_employee }
						approvedAtByEmployee={ approved_at_by_employee }
						employeeExceptions={ employee_exceptions }
						facilitatorShiftCountByEmployee={ facilitator_shift_count_by_employee }
						facilitatorReviewedShiftCountByEmployee={ facilitator_reviewed_shift_count_by_employee }
						unreviewedShiftsByTimesheet={ unreviewed_shifts_by_timesheet }
						pagination={ pagination }
						pendingCount={ pendingCount }
						flaggedCount={ flaggedCount }
						defaultTab="needs_approval"
					/>
				</Table.Provider>
			</Section>

			{ finalized && (
				<Section variant="panel" className={ classes.panel }>
					<Title order={ 4 }>{ t("views.pay_periods.show.adjustments_title") }</Title>
					<AdjustmentForm
						payPeriodSlug={ payPeriodSlug }
						employees={ employees }
						timesheetIdsByEmployee={ timesheet_ids_by_employee }
					/>
					{ adjustments.length === 0
						? (
							<Text size="sm" c="dimmed">{ t("views.pay_periods.show.no_adjustments") }</Text>
						)
						: (
							<Stack gap="xs">
								{ adjustments.map(adjustment => (
									<Box key={ adjustment.id }>
										<Text size="sm" fw={ 600 }>{ adjustment.reason }</Text>
										<Text size="xs" c="dimmed">
											{ formatter.datetime.dateShort(adjustment.created_at) }
										</Text>
										<Text size="xs" c="dimmed">
											{ JSON.stringify(adjustment.change_set) }
										</Text>
									</Box>
								)) }
							</Stack>
						) }
				</Section>
			) }
		</PeriodShell>
	)
}
