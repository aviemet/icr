import { useTranslation } from "react-i18next"

import { Grid } from "@/components"
import { CurrencyInput, DateInput, Label, Select, Textarea, TextInput } from "@/components/Inputs"
import { JobTitlesDropdown } from "@/components/Inputs/Dropdowns"
import { OFFER_PERIOD_VALUES } from "@/domains/Employees/Hiring/offerOptions"

export interface OfferTermsFieldsProps {
	prefix?: string
	jobTitleLabel?: string
	showEmployeeNumber?: boolean
	currentRateLabel?: string
}

export function OfferTermsFields({
	prefix = "offer",
	jobTitleLabel,
	showEmployeeNumber = true,
	currentRateLabel,
}: OfferTermsFieldsProps) {
	const { t } = useTranslation()
	const resolvedJobTitleLabel = jobTitleLabel ?? t("views.employees.status.offer_terms.job_title")

	const periodOptions = OFFER_PERIOD_VALUES.map(value => ({
		value,
		label: t(`views.employees.periods.${value}`),
	}))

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
			<Grid.Col span={ { xxs: 12, sm: 6 } }>
				<Label required htmlFor={ `${prefix}.rate` } hint={ currentRateLabel }>
					{ t("views.employees.status.offer_terms.rate") }
				</Label>
				<CurrencyInput
					name={ `${prefix}.rate` }
					decimalScale={ 2 }
					required
				/>
			</Grid.Col>
			<Grid.Col span={ { xxs: 12, sm: 6 } }>
				<Select
					name={ `${prefix}.period` }
					label={ t("views.employees.status.offer_terms.period") }
					options={ periodOptions }
					required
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
