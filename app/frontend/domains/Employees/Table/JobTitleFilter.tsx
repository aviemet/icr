import { useMemo } from "react"
import { useTranslation } from "react-i18next"

import { CheckboxListFilter } from "@/components/Table/Filters"

interface JobTitleFilterProps {
	options: string[]
	searchValue: string
	onSearchChange: (value: string) => void
	selectedTitles: string[]
	onSelectedTitlesChange: (value: string[]) => void
}

export function JobTitleFilter({
	options,
	searchValue,
	onSearchChange,
	selectedTitles,
	onSelectedTitlesChange,
}: JobTitleFilterProps) {
	const { t } = useTranslation()
	const checkboxOptions = useMemo(() => options.map(option => ({ value: option, label: option })), [options])

	return (
		<CheckboxListFilter
			label={ t("views.employees.table.job_title") }
			selectAllLabel={ t("views.employees.table.job_title_select_all") }
			options={ checkboxOptions }
			searchValue={ searchValue }
			onSearchChange={ onSearchChange }
			selectedValues={ selectedTitles }
			onSelectedValuesChange={ onSelectedTitlesChange }
		/>
	)
}
