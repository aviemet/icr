import { useTranslation } from "react-i18next"

import { Grid } from "@/components"
import { DateInput, Textarea, TextInput } from "@/components/Inputs"
import { JobTitlesDropdown } from "@/components/Inputs/Dropdowns"

export interface OfferTermsFieldsProps {
	prefix?: string
	jobTitleLabel?: string
	showEmployeeNumber?: boolean
}

export function OfferTermsFields({
	prefix = "offer",
	jobTitleLabel,
	showEmployeeNumber = true,
}: OfferTermsFieldsProps) {
	const { t } = useTranslation()
	const resolvedJobTitleLabel = jobTitleLabel ?? t("views.employees.status.offer_terms.job_title")

	return (
		<>
			<Grid.Col span={ { xxs: 12, sm: 6 } }>
				<JobTitlesDropdown
					name={ `${prefix}.job_title_id` }
					label={ resolvedJobTitleLabel }
					required
				/>
			</Grid.Col>
			<Grid.Col span={ { xxs: 12, sm: 6 } }>
				<DateInput
					name={ `${prefix}.proposed_start_on` }
					label={ t("views.employees.status.offer_terms.effective_date") }
					required
					valueFormat="YYYY-MM-DD"
				/>
			</Grid.Col>
			{ showEmployeeNumber && (
				<Grid.Col span={ { xxs: 12, sm: 6 } }>
					<TextInput name={ `${prefix}.employee_number` } label={ t("views.employees.status.offer_terms.employee_number") } />
				</Grid.Col>
			) }
			<Grid.Col span={ { xxs: 12 } }>
				<Textarea name={ `${prefix}.notes` } label={ t("views.employees.status.offer_terms.notes") } minRows={ 2 } />
			</Grid.Col>
		</>
	)
}
