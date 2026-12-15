import { useState } from "react"
import { useTranslation } from "react-i18next"

import { CheckboxListFilter } from "@/components/Table/Filters"

const ELIGIBILITY_OPTIONS = [
	{ value: "true", labelKey: "eligible_for_rehire_yes" },
	{ value: "false", labelKey: "eligible_for_rehire_no" },
] as const

export function EligibleForRehireFilter({
	value,
	onChange,
}: {
	value: string
	onChange: (value: string) => void
}) {
	const { t } = useTranslation()
	const [searchValue, setSearchValue] = useState("")
	const options = ELIGIBILITY_OPTIONS.map(option => ({
		value: option.value,
		label: t(`views.employees.table.${option.labelKey}`),
	}))

	return (
		<CheckboxListFilter
			label={ t("views.employees.table.eligible_for_rehire") }
			selectAllLabel={ t("views.employees.table.status_select_all") }
			options={ options }
			searchValue={ searchValue }
			onSearchChange={ setSearchValue }
			selectedValues={ value ? [value] : [] }
			onSelectedValuesChange={ (next) => {
				if(next.length === 0) {
					onChange("")
					return
				}

				const added = next.find(item => item !== value)
				onChange(added ?? next[0] ?? "")
			} }
		/>
	)
}
