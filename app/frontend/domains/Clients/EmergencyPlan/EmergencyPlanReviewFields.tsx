import { useTranslation } from "react-i18next"

import { Grid } from "@/components"
import { DateInput, MultiSelect, Select } from "@/components/Inputs"
import { FormBand } from "@/features"

import { monthOptions } from "./emergencyPlanDrafts"

export function EmergencyPlanReviewFields() {
	const { t } = useTranslation()
	const months = monthOptions()

	return (
		<FormBand title={ t("views.clients.show.emergency.review") }>
			<Grid>
				<Grid.Col span={ { xs: 12, sm: 6, md: 4 } }>
					<Select
						name="emergency_plan.annual_review_month"
						label={ t("views.clients.show.emergency.annual_review_month") }
						options={ months }
						clearable
					/>
				</Grid.Col>
				<Grid.Col span={ { xs: 12, sm: 6 } }>
					<MultiSelect
						name="emergency_plan.quarterly_review_months"
						label={ t("views.clients.show.emergency.quarterly_review_months") }
						options={ months }
					/>
				</Grid.Col>
				<Grid.Col span={ { xs: 12, sm: 6, md: 4 } }>
					<DateInput
						name="emergency_plan.reviewed_on"
						label={ t("views.clients.show.emergency.reviewed_on") }
					/>
				</Grid.Col>
			</Grid>
		</FormBand>
	)
}
