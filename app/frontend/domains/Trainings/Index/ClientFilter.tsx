import { useMemo } from "react"
import { useTranslation } from "react-i18next"

import { CheckboxListFilter } from "@/components/Table/Filters"

export interface TrainingClientOption {
	id: string
	name: string
}

interface ClientFilterProps {
	options: TrainingClientOption[]
	searchValue: string
	onSearchChange: (value: string) => void
	selectedIds: string[]
	onSelectedIdsChange: (value: string[]) => void
}

export function ClientFilter({
	options,
	searchValue,
	onSearchChange,
	selectedIds,
	onSelectedIdsChange,
}: ClientFilterProps) {
	const { t } = useTranslation()
	const checkboxOptions = useMemo(
		() => options.map(option => ({ value: option.id, label: option.name })),
		[options],
	)

	return (
		<CheckboxListFilter
			label={ t("views.trainings.index.columns.clients") }
			selectAllLabel={ t("views.trainings.index.clients_select_all") }
			options={ checkboxOptions }
			searchValue={ searchValue }
			onSearchChange={ onSearchChange }
			selectedValues={ selectedIds }
			onSelectedValuesChange={ onSelectedIdsChange }
		/>
	)
}
