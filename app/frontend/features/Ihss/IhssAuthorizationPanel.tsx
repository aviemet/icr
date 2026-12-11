import { useTranslation } from "react-i18next"

import { MetricTile, SummaryReadout, SummaryReadoutBlock, SummaryReadoutRow } from "@/features/RecordShow"
import { formatter } from "@/lib"

import { type IhssAuthorizationRow } from "./authorizationRows"

export interface IhssAuthorizationPanelProps {
	rows: IhssAuthorizationRow[]
	showPeriodUsed?: boolean
}

export function IhssAuthorizationPanel({ rows, showPeriodUsed = false }: IhssAuthorizationPanelProps) {
	const { t } = useTranslation()
	if(rows.length === 0) return null

	return (
		<MetricTile title={ t("views.pay_periods.ihss.budget.title") }>
			<SummaryReadout>
				{ rows.map(row => {
					const over = (row.unmet ?? 0) > 0 || row.used > row.authorized
					const exhausted = row.remaining <= 0

					return (
						<SummaryReadoutBlock key={ row.clientId } heading={ row.clientName }>
							<SummaryReadoutRow
								label={ t("views.pay_periods.ihss.budget.authorized") }
								value={ formatter.number.decimal(row.authorized, 2) }
							/>
							<SummaryReadoutRow
								label={ t("views.pay_periods.ihss.budget.month_used") }
								value={ formatter.number.decimal(row.used, 2) }
								alert={ over }
							/>
							{ showPeriodUsed && (
								<SummaryReadoutRow
									label={ t("views.pay_periods.ihss.budget.period_used") }
									value={ formatter.number.decimal(row.periodUsed ?? 0, 2) }
								/>
							) }
							<SummaryReadoutRow
								label={ t("views.pay_periods.ihss.budget.remaining") }
								value={ formatter.number.decimal(row.remaining, 2) }
								alert={ exhausted || over }
							/>
						</SummaryReadoutBlock>
					)
				}) }
			</SummaryReadout>
		</MetricTile>
	)
}
