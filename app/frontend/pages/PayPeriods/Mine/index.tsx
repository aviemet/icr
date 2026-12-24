import { useTranslation } from "react-i18next"

import { Page, Section } from "@/components"
import { MyPeriodsTable, type MyPayPeriodRow } from "@/domains/PayPeriods/MyPeriodsTable"
import { Routes } from "@/lib"

interface PayPeriodsMineProps {
	employee: Schema.EmployeesIndex
	periods: MyPayPeriodRow[]
	pagination?: Schema.Pagination
}

export default function PayPeriodsMine({ employee, periods, pagination }: PayPeriodsMineProps) {
	const { t } = useTranslation()

	return (
		<Page
			title={ t("views.pay_periods.mine.title") }
			breadcrumbs={ [
				{ title: t("views.pay_periods.mine.title"), href: Routes.myPayrollPeriods() },
			] }
		>
			<Section variant="panel">
				<MyPeriodsTable employeeSlug={ employee.slug } periods={ periods } pagination={ pagination } />
			</Section>
		</Page>
	)
}
