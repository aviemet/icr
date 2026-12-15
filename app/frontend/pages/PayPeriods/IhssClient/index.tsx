import { useTranslation } from "react-i18next"

import { Page } from "@/components"
import {
	IhssAssignmentBoard,
	type IhssAssignmentRow,
} from "@/domains/PayPeriods/IhssAssignmentBoard"
import { periodRangeLabel } from "@/domains/PayPeriods/periodTypes"
import { Routes } from "@/lib"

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
	remaining_authorized?: number
	max_hours?: number
	used_outside_period?: number
	period_weeks?: number
	bucket_mode?: string
}

export default function PayPeriodsIhssClient({
	pay_period,
	period_dates,
	finalized,
	period_client,
	assignment_rows,
	remaining_authorized = 0,
	max_hours,
	used_outside_period = 0,
	period_weeks,
	bucket_mode = "total",
}: PayPeriodsIhssClientProps) {
	const { t } = useTranslation()
	const periodRange = periodRangeLabel(period_dates)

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
				remainingAuthorized={ remaining_authorized }
				maxHours={ max_hours ?? remaining_authorized }
				usedOutsidePeriod={ used_outside_period }
				periodWeeks={ period_weeks }
				bucketMode={ bucket_mode }
			/>
		</Page>
	)
}
