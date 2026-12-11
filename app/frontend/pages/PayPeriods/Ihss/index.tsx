import { useTranslation } from "react-i18next"

import { Page } from "@/components"
import {
	IhssOverviewBoard,
	type IhssClientSummary,
} from "@/domains/PayPeriods/IhssOverviewBoard"
import { formatter, Routes } from "@/lib"

interface PayPeriodsIhssProps {
	pay_period: Schema.PayPeriod
	period_dates: [string, string]
	run_status?: string
	finalized: boolean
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
	summary?: {
		total_count: number
		approved_count: number
		pending_count: number
		flagged_count: number
	}
	client_summaries: IhssClientSummary[]
}

export default function PayPeriodsIhss({
	pay_period,
	period_dates,
	run_status,
	finalized,
	can_calculate = false,
	can_finalize = false,
	can_export = false,
	finalize_blocked_reason = null,
	calculation_invalidated = false,
	summary,
	client_summaries,
}: PayPeriodsIhssProps) {
	const { t } = useTranslation()
	const [periodStart, periodEnd] = period_dates
	const periodRange = periodStart && periodEnd ? formatter.datetime.range(periodStart, periodEnd) : ""

	return (
		<Page
			title={ t("views.pay_periods.ihss.title") }
			breadcrumbs={ [
				{ title: t("views.pay_periods.index.title"), href: Routes.payrollPeriods() },
				{ title: periodRange || t("views.pay_periods.show.title") },
			] }
		>
			<IhssOverviewBoard
				payPeriodSlug={ pay_period.slug }
				periodDates={ period_dates }
				runStatus={ run_status || (finalized ? "finalized" : "open") }
				finalized={ finalized }
				clientSummaries={ client_summaries }
				calculationInvalidated={ calculation_invalidated }
				canCalculate={ can_calculate }
				canFinalize={ can_finalize }
				canExport={ can_export }
				finalizeBlockedReason={ finalize_blocked_reason }
				approvedCount={ summary?.approved_count }
				totalCount={ summary?.total_count }
				finalizedAt={ pay_period.finalized_at ? String(pay_period.finalized_at) : null }
			/>
		</Page>
	)
}
