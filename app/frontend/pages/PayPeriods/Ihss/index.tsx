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
	finalized: boolean
	client_summaries: IhssClientSummary[]
}

export default function PayPeriodsIhss({
	pay_period,
	period_dates,
	finalized,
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
				{ title: periodRange || t("views.pay_periods.show.title"), href: Routes.period(pay_period.slug) },
				{ title: t("views.pay_periods.ihss.title") },
			] }
		>
			<IhssOverviewBoard
				payPeriodSlug={ pay_period.slug }
				periodDates={ period_dates }
				finalized={ finalized }
				clientSummaries={ client_summaries }
			/>
		</Page>
	)
}
