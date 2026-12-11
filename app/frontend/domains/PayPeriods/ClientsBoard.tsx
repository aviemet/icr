import dayjs from "dayjs"
import { useMemo } from "react"
import { useTranslation } from "react-i18next"

import {
	Box,
	Section,
	Text,
} from "@/components"
import { type IhssMonthUsage } from "@/features"
import * as classes from "@/features/RecordShow/BoardPrimitives.css"

import { countClientsWithPending } from "./clientBoardMetrics"
import { ClientsTable } from "./ClientsTable"
import { payrollDueDateLabel } from "./dueDateLabel"
import { PeriodShell } from "./PeriodShell"

type FinalizeBlockedReason =
	| "already_finalized"
	| "before_period_end"
	| "pending_approvals"
	| "not_calculated"
	| null

export interface ClientsBoardProps {
	payPeriodSlug: string
	periodDates: [string, string]
	runStatus: string
	finalized: boolean
	canViewEmployees: boolean
	canViewIhss?: boolean
	calculationInvalidated?: boolean
	canCalculate?: boolean
	canFinalize?: boolean
	canExport?: boolean
	finalizeBlockedReason?: FinalizeBlockedReason
	approvedCount?: number
	totalCount?: number
	payrollDueDate?: string
	finalizedAt?: string | null
	facilitatorPendingShiftCount: number
	periodClients: Schema.ClientsPersisted[]
	pendingShiftCountByClient: Record<string, number>
	reviewedShiftCountByClient: Record<string, number>
	totalShiftCountByClient: Record<string, number>
	ihssHoursByClient?: Record<string, number>
	ihssMonthUsage?: IhssMonthUsage
}

export function ClientsBoard({
	payPeriodSlug,
	periodDates,
	runStatus,
	finalized,
	canViewEmployees,
	canViewIhss = false,
	calculationInvalidated = false,
	canCalculate = false,
	canFinalize = false,
	canExport = false,
	finalizeBlockedReason = null,
	approvedCount,
	totalCount,
	payrollDueDate,
	finalizedAt,
	facilitatorPendingShiftCount,
	periodClients,
	pendingShiftCountByClient,
	reviewedShiftCountByClient,
	totalShiftCountByClient,
	ihssHoursByClient = {},
	ihssMonthUsage = {},
}: ClientsBoardProps) {
	const { t } = useTranslation()
	const clientsNeedingReview = useMemo(
		() => countClientsWithPending(periodClients, pendingShiftCountByClient),
		[periodClients, pendingShiftCountByClient],
	)
	const dueInDays = payrollDueDate
		? dayjs(payrollDueDate).startOf("day").diff(dayjs().startOf("day"), "day")
		: 0

	return (
		<PeriodShell
			payPeriodSlug={ payPeriodSlug }
			periodDates={ periodDates }
			runStatus={ runStatus }
			activeTab="clients"
			canViewEmployees={ canViewEmployees }
			canViewIhss={ canViewIhss }
			calculationInvalidated={ calculationInvalidated }
			canCalculate={ canCalculate }
			canFinalize={ canFinalize }
			canExport={ canExport }
			finalizeBlockedReason={ finalizeBlockedReason }
			approvedCount={ approvedCount }
			totalCount={ totalCount }
			finalizedAt={ finalized ? finalizedAt : null }
			payrollDueDateLabel={ finalized || !payrollDueDate
				? null
				: payrollDueDateLabel(dueInDays, t, {
					dueInDays: "views.pay_periods.index.summary.due_in_days",
					overdueByDays: "views.pay_periods.index.summary.overdue_by_days",
				}) }
		>
			{ facilitatorPendingShiftCount > 0 && (
				<Box>
					<Text size="sm" fw={ 600 } c="red">
						{ t("views.pay_periods.clients.pending_shifts", {
							count: facilitatorPendingShiftCount,
						}) }
					</Text>
					{ clientsNeedingReview > 0 && (
						<span className={ classes.subtitle }>
							{ t("views.pay_periods.clients.clients_needing_review", {
								count: clientsNeedingReview,
							}) }
						</span>
					) }
				</Box>
			) }

			<Section variant="panel" className={ classes.panel }>
				<ClientsTable
					payPeriodSlug={ payPeriodSlug }
					clients={ periodClients }
					pendingShiftCountByClient={ pendingShiftCountByClient }
					reviewedShiftCountByClient={ reviewedShiftCountByClient }
					totalShiftCountByClient={ totalShiftCountByClient }
					ihssHoursByClient={ ihssHoursByClient }
					ihssMonthUsage={ ihssMonthUsage }
				/>
			</Section>
		</PeriodShell>
	)
}
