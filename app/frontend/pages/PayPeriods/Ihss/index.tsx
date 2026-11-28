import { useTranslation } from "react-i18next"

import { Page } from "@/components"
import {
	IhssAssignmentBoard,
	type IhssAssignmentRow,
} from "@/domains/PayPeriods/IhssAssignmentBoard"
import { type IhssMonthUsage } from "@/features"
import { formatter, Routes } from "@/lib"

interface PayPeriodsIhssProps {
	pay_period: Schema.PayPeriod
	period_dates: [string, string]
	finalized: boolean
	assignment_rows: IhssAssignmentRow[]
	month_usage?: IhssMonthUsage
	period_hours_by_client?: Record<string, number>
	months?: string[]
}

export default function PayPeriodsIhss({
	pay_period,
	period_dates,
	finalized,
	assignment_rows,
	month_usage = {},
	period_hours_by_client = {},
	months = [],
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
			<IhssAssignmentBoard
				payPeriodSlug={ pay_period.slug }
				periodDates={ period_dates }
				finalized={ finalized }
				assignmentRows={ assignment_rows }
				monthUsage={ month_usage }
				periodHoursByClient={ period_hours_by_client }
				months={ months }
			/>
		</Page>
	)
}
