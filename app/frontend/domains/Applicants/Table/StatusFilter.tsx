import { useState } from "react"
import { useTranslation } from "react-i18next"

import { CheckboxListFilter } from "@/components/Table/Filters"

import { APPLICANT_HIRING_STATES, type ApplicantHiringState } from "./filterApplicants"

export interface StatusFilterProps {
	selectedHiringStates: ApplicantHiringState[]
	onSelectedHiringStatesChange: (value: ApplicantHiringState[]) => void
}

export function StatusFilter({ selectedHiringStates, onSelectedHiringStatesChange }: StatusFilterProps) {
	const { t } = useTranslation()
	const [searchValue, setSearchValue] = useState("")
	const options = APPLICANT_HIRING_STATES.map(state => ({
		value: state,
		label: t(`views.applicants.table.hiring_states.${state}`),
	}))

	return (
		<CheckboxListFilter
			label={ t("views.applicants.table.hiring_state") }
			selectAllLabel={ t("views.employees.table.status_select_all") }
			options={ options }
			searchValue={ searchValue }
			onSearchChange={ setSearchValue }
			selectedValues={ selectedHiringStates }
			onSelectedValuesChange={ (value) => onSelectedHiringStatesChange(value as ApplicantHiringState[]) }
		/>
	)
}
