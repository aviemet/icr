import { useTranslation } from "react-i18next"

import { Page } from "@/components"
import {
	ClosePeriodBoard,
	type CloseSummary,
	type ReadinessGate,
} from "@/domains/PayPeriods/ClosePeriodBoard"
import { formatter, Routes } from "@/lib"

interface PayPeriodsCloseProps {
	pay_period: Schema.PayPeriod
	period_dates: [string, string]
	can_finalize: boolean
	finalize_blocked_reason?: string | null
	readiness_checklist: ReadinessGate[]
	summary: CloseSummary
}

export default function PayPeriodsClose({
	pay_period,
	period_dates,
	can_finalize,
	finalize_blocked_reason = null,
	readiness_checklist,
	summary,
}: PayPeriodsCloseProps) {
	const { t } = useTranslation()
	const [periodStart, periodEnd] = period_dates
	const periodRange = periodStart && periodEnd ? formatter.datetime.range(periodStart, periodEnd) : ""

	return (
		<Page
			title={ t("views.pay_periods.close.title") }
			breadcrumbs={ [
				{ title: t("views.pay_periods.index.title"), href: Routes.payrollPeriods() },
				{ title: periodRange || t("views.pay_periods.show.title"), href: Routes.period(pay_period.slug) },
				{ title: t("views.pay_periods.close.title") },
			] }
		>
			<ClosePeriodBoard
				payPeriodSlug={ pay_period.slug }
				periodDates={ period_dates }
				canFinalize={ can_finalize }
				finalizeBlockedReason={ finalize_blocked_reason }
				readinessChecklist={ readiness_checklist }
				summary={ summary }
			/>
		</Page>
	)
}
