import { useTranslation } from "react-i18next"

import { Page } from "@/components"
import { ClientReviewBoard } from "@/domains/PayPeriods/ClientReviewBoard"
import { type ClientHoursSlice, type ClientPeriodEmployee } from "@/domains/PayPeriods/clientShiftEmployees"
import { periodRangeLabel } from "@/domains/PayPeriods/periodTypes"
import { type IhssMonthUsage } from "@/features"
import { Routes } from "@/lib"

interface PayPeriodsClientProps {
	pay_period: Schema.PayPeriod
	period_dates: [string, string]
	finalized: boolean
	can_facilitator_approve: boolean
	can_view_employees: boolean
	period_client: Schema.ClientsPersisted
	period_employees: ClientPeriodEmployee[]
	shifts: Schema.ShiftsReview[]
	shift_exception_reasons: Record<string, string[]>
	shift_ot_hours: Record<string, number>
	shift_double_time_hours?: Record<string, number>
	employee_client_hours?: Record<string, ClientHoursSlice>
	ihss_hours_used?: number
	ihss_month_usage?: IhssMonthUsage
	ihss_applied_hours_by_occurrence?: Record<string, number>
	ihss_assignment_mode?: string
	can_edit_ihss?: boolean
}

export default function PayPeriodsClient({
	pay_period,
	period_dates,
	finalized,
	can_facilitator_approve,
	can_view_employees,
	period_client,
	period_employees,
	shifts,
	shift_exception_reasons = {},
	shift_ot_hours = {},
	shift_double_time_hours = {},
	employee_client_hours = {},
	ihss_hours_used = 0,
	ihss_month_usage = {},
	ihss_applied_hours_by_occurrence = {},
	ihss_assignment_mode = "shift",
	can_edit_ihss = false,
}: PayPeriodsClientProps) {
	const { t } = useTranslation()
	const periodRange = periodRangeLabel(period_dates)
	const clientName = period_client.full_name ?? period_client.name ?? "-"

	return (
		<Page
			title={ clientName }
			breadcrumbs={ [
				{ title: t("views.pay_periods.index.title"), href: Routes.payrollPeriods() },
				{
					title: periodRange || t("views.pay_periods.show.title"),
					href: can_view_employees
						? Routes.period(pay_period.slug)
						: Routes.clientsPeriod(pay_period.slug),
				},
				{ title: t("views.pay_periods.clients.title"), href: Routes.clientsPeriod(pay_period.slug) },
				{ title: clientName },
			] }
		>
			<ClientReviewBoard
				payPeriodId={ pay_period.id }
				payPeriodSlug={ pay_period.slug }
				periodDates={ period_dates }
				finalized={ finalized }
				canFacilitatorApprove={ can_facilitator_approve }
				periodClient={ period_client }
				periodEmployees={ period_employees }
				shifts={ shifts }
				shiftExceptionReasons={ shift_exception_reasons }
				shiftOtHours={ shift_ot_hours }
				shiftDoubleTimeHours={ shift_double_time_hours }
				employeeClientHours={ employee_client_hours }
				ihssHoursUsed={ ihss_hours_used }
				ihssMonthUsage={ ihss_month_usage }
				ihssAppliedHoursByOccurrence={ ihss_applied_hours_by_occurrence }
				ihssAssignmentMode={ ihss_assignment_mode }
				canEditIhss={ can_edit_ihss }
			/>
		</Page>
	)
}
