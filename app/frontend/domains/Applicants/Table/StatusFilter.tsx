import { useState } from "react"
import { useTranslation } from "react-i18next"

import { CheckboxListFilter } from "@/components/Table/Filters"

import { APPLICANT_STATUSES, type ApplicantStatus } from "./filterApplicants"

export interface StatusFilterProps {
	selectedStatuses: ApplicantStatus[]
	onSelectedStatusesChange: (value: ApplicantStatus[]) => void
}

export function StatusFilter({ selectedStatuses, onSelectedStatusesChange }: StatusFilterProps) {
	const { t } = useTranslation()
	const [searchValue, setSearchValue] = useState("")
	const options = APPLICANT_STATUSES.map(status => ({
		value: status,
		label: t(`views.employees.table.statuses.${status}`),
	}))

	return (
		<CheckboxListFilter
			label={ t("views.employees.table.status") }
			selectAllLabel={ t("views.employees.table.status_select_all") }
			options={ options }
			searchValue={ searchValue }
			onSearchChange={ setSearchValue }
			selectedValues={ selectedStatuses }
			onSelectedValuesChange={ (value) => onSelectedStatusesChange(value as ApplicantStatus[]) }
		/>
	)
}
