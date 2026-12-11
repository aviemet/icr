import { useTranslation } from "react-i18next"

import { Page } from "@/components"
import { ClientsBoard } from "@/domains/PayPeriods/ClientsBoard"
import { type IhssMonthUsage } from "@/features"
import { formatter, Routes } from "@/lib"

interface PayPeriodsClientsProps {
	pay_period: Schema.PayPeriod
	period_dates: [string, string]
	payroll_due_date: string
	run_status?: string
	finalized: boolean
	can_facilitator_approve: boolean
	can_view_employees: boolean
	can_view_ihss?: boolean
	can_calculate?: boolean
	can_finalize?: boolean
	can_export?: boolean
	finalize_blocked_reason?:
		| "already_finalized"
		| "before_period_end"
		| "pending_approvals"
		| "not_calculated"
		| null
	calculation_invalidated?: boolean
	summary: {
		total_count: number
		approved_count: number
		pending_count: number
		flagged_count: number
		facilitator_pending_shift_count?: number
	}
	period_clients: Schema.ClientsPersisted[]
	pending_shift_count_by_client: Record<string, number>
	reviewed_shift_count_by_client: Record<string, number>
	total_shift_count_by_client: Record<string, number>
	ihss_hours_by_client?: Record<string, number>
	ihss_month_usage?: IhssMonthUsage
}

export default function PayPeriodsClients({
	pay_period,
	period_dates,
	payroll_due_date,
	run_status,
	finalized,
	can_view_employees,
	can_view_ihss = false,
	can_calculate = false,
	can_finalize = false,
	can_export = false,
	finalize_blocked_reason = null,
	calculation_invalidated = false,
	summary,
	period_clients,
	pending_shift_count_by_client = {},
	reviewed_shift_count_by_client = {},
	total_shift_count_by_client = {},
	ihss_hours_by_client = {},
	ihss_month_usage = {},
}: PayPeriodsClientsProps) {
	const { t } = useTranslation()
	const [periodStart, periodEnd] = period_dates
	const periodRange = periodStart && periodEnd ? formatter.datetime.range(periodStart, periodEnd) : ""

	return (
		<Page
			title={ t("views.pay_periods.clients.title") }
			breadcrumbs={ [
				{ title: t("views.pay_periods.index.title"), href: Routes.payrollPeriods() },
				{ title: periodRange || t("views.pay_periods.show.title") },
			] }
		>
			<ClientsBoard
				payPeriodSlug={ pay_period.slug }
				periodDates={ period_dates }
				runStatus={ run_status || (finalized ? "finalized" : "open") }
				finalized={ finalized }
				canViewEmployees={ can_view_employees }
				canViewIhss={ can_view_ihss }
				calculationInvalidated={ calculation_invalidated }
				canCalculate={ can_calculate }
				canFinalize={ can_finalize }
				canExport={ can_export }
				finalizeBlockedReason={ finalize_blocked_reason }
				approvedCount={ summary.approved_count }
				totalCount={ summary.total_count }
				payrollDueDate={ payroll_due_date }
				finalizedAt={ pay_period.finalized_at ? String(pay_period.finalized_at) : null }
				facilitatorPendingShiftCount={ summary.facilitator_pending_shift_count ?? 0 }
				periodClients={ period_clients }
				pendingShiftCountByClient={ pending_shift_count_by_client }
				reviewedShiftCountByClient={ reviewed_shift_count_by_client }
				totalShiftCountByClient={ total_shift_count_by_client }
				ihssHoursByClient={ ihss_hours_by_client }
				ihssMonthUsage={ ihss_month_usage }
			/>
		</Page>
	)
}
