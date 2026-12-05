import { useTranslation } from "react-i18next"

import { Box, Text } from "@/components"
import { MetricLine } from "@/features/RecordShow"
import { formatter } from "@/lib"

import { type IhssMonthBudget } from "./monthUsage"

export interface IhssBudgetSummaryProps {
	budget: IhssMonthBudget | null
	periodUsed?: number
	label?: string
}

export function IhssBudgetSummary({ budget, periodUsed, label }: IhssBudgetSummaryProps) {
	const { t } = useTranslation()
	if(!budget) return null

	const authorized = budget.authorized ?? 0
	const over = (budget.unmet ?? 0) > 0 || budget.used > authorized
	const exhausted = budget.remaining <= 0

	return (
		<Box>
			{ label && (
				<Text size="sm" fw={ 600 } mb={ 4 }>{ label }</Text>
			) }
			<MetricLine
				label={ t("views.pay_periods.ihss.budget.authorized") }
				value={ formatter.number.decimal(authorized, 2) }
			/>
			<MetricLine
				label={ t("views.pay_periods.ihss.budget.month_used") }
				value={ (
					<Text span c={ over ? "red" : undefined }>
						{ formatter.number.decimal(budget.used, 2) }
					</Text>
				) }
			/>
			{ typeof periodUsed === "number" && (
				<MetricLine
					label={ t("views.pay_periods.ihss.budget.period_used") }
					value={ formatter.number.decimal(periodUsed, 2) }
				/>
			) }
			<MetricLine
				label={ t("views.pay_periods.ihss.budget.remaining") }
				value={ (
					<Text span c={ exhausted || over ? "red" : undefined }>
						{ formatter.number.decimal(budget.remaining, 2) }
					</Text>
				) }
			/>
		</Box>
	)
}
