import { useTranslation } from "react-i18next"

import {
	MetricTile,
	SummaryReadout,
	SummaryReadoutRow,
} from "@/features"
import { formatter } from "@/lib"

export interface ReviewHoursTotalRow {
	key: string
	label: string
	hours: number
	alert?: boolean
}

interface ReviewHoursTotalsProps {
	rows: ReviewHoursTotalRow[]
	title?: string
}

export function ReviewHoursTotals({ rows, title }: ReviewHoursTotalsProps) {
	const { t } = useTranslation()
	if(rows.length === 0) return null

	return (
		<MetricTile title={ title ?? t("views.timesheets.employee_review.hours_summary") }>
			<SummaryReadout>
				{ rows.map(row => (
					<SummaryReadoutRow
						key={ row.key }
						label={ row.label }
						value={ `${formatter.number.decimal(row.hours, 2)} hrs` }
						alert={ row.alert }
					/>
				)) }
			</SummaryReadout>
		</MetricTile>
	)
}
