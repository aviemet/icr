import { useState } from "react"
import { useTranslation } from "react-i18next"

import { CheckboxListFilter } from "@/components/Table/Filters"

export function PipelineStageFilter({
	options,
	selectedIds,
	onSelectedIdsChange,
}: {
	options: Schema.EmployeePipelineStagesOptions[]
	selectedIds: string[]
	onSelectedIdsChange: (value: string[]) => void
}) {
	const { t } = useTranslation()
	const [searchValue, setSearchValue] = useState("")

	return (
		<CheckboxListFilter
			label={ t("views.applicants.table.stage") }
			selectAllLabel={ t("views.employees.table.status_select_all") }
			options={ options.map(stage => ({ value: stage.id, label: stage.name })) }
			searchValue={ searchValue }
			onSearchChange={ setSearchValue }
			selectedValues={ selectedIds }
			onSelectedValuesChange={ onSelectedIdsChange }
		/>
	)
}
