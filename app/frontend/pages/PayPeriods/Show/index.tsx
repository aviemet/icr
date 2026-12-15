import { useTranslation } from "react-i18next"

import { Page } from "@/components"
import { PeriodShowBoard, type PeriodShowBoardProps } from "@/domains/PayPeriods/PeriodShowBoard"
import { periodRangeLabel } from "@/domains/PayPeriods/periodTypes"
import { Routes } from "@/lib"

export default function PayPeriodsShow(props: PeriodShowBoardProps) {
	const { t } = useTranslation()
	const periodRange = periodRangeLabel(props.period_dates)

	return (
		<Page
			title={ t("views.pay_periods.show.title") }
			breadcrumbs={ [
				{ title: t("views.pay_periods.index.title"), href: Routes.payrollPeriods() },
				{ title: periodRange || t("views.pay_periods.show.title") },
			] }
		>
			<PeriodShowBoard { ...props } />
		</Page>
	)
}
