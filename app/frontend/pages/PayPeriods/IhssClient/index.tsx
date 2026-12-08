import { useTranslation } from "react-i18next"

import { Page } from "@/components"
import {
	IhssAssignmentBoard,
	type IhssAssignmentRow,
} from "@/domains/PayPeriods/IhssAssignmentBoard"
import { type IhssMonthUsage } from "@/features"
import { formatter, Routes } from "@/lib"

interface PeriodClientProps {
	id: string
	slug: string
	name: string
	authorized_hours?: number | null
}

interface PayPeriodsIhssClientProps {
	pay_period: Schema.PayPeriod
	period_dates: [string, string]
	finalized: boolean
	period_client: PeriodClientProps
	assignment_rows: IhssAssignmentRow[]
	month_usage?: IhssMonthUsage
	period_hours_by_client?: Record<string, number>
	months?: string[]
	period_weeks?: number
	bucket_mode?: string
}

export default function PayPeriodsIhssClient({
	pay_period,
	period_dates,
	finalized,
	period_client,
	assignment_rows,
	month_usage = {},
	period_hours_by_client = {},
	months = [],
	period_weeks,
	bucket_mode = "total",
}: PayPeriodsIhssClientProps) {
	const { t } = useTranslation()
	const [periodStart, periodEnd] = period_dates
	const periodRange = periodStart && periodEnd ? formatter.datetime.range(periodStart, periodEnd) : ""

	return (
		<Page
			title={ period_client.name }
			breadcrumbs={ [
				{ title: t("views.pay_periods.index.title"), href: Routes.payrollPeriods() },
				{ title: periodRange || t("views.pay_periods.show.title"), href: Routes.period(pay_period.slug) },
				{ title: t("views.pay_periods.ihss.title"), href: Routes.ihssPeriod(pay_period.slug) },
				{ title: period_client.name },
			] }
		>
			<IhssAssignmentBoard
				payPeriodSlug={ pay_period.slug }
				periodDates={ period_dates }
				finalized={ finalized }
				clientId={ period_client.id }
				clientSlug={ period_client.slug }
				clientName={ period_client.name }
				authorizedHours={ period_client.authorized_hours }
				assignmentRows={ assignment_rows }
				monthUsage={ month_usage }
				periodHoursByClient={ period_hours_by_client }
				months={ months }
				periodWeeks={ period_weeks }
				bucketMode={ bucket_mode }
			/>
		</Page>
	)
}
