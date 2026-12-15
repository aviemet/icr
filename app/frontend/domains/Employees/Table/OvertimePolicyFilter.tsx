import { useState } from "react"
import { useTranslation } from "react-i18next"

import { CheckboxListFilter } from "@/components/Table/Filters"

const OVERTIME_POLICIES = ["standard", "personal_attendant"] as const

export function OvertimePolicyFilter({
	selectedPolicies,
	onSelectedPoliciesChange,
}: {
	selectedPolicies: string[]
	onSelectedPoliciesChange: (value: string[]) => void
}) {
	const { t } = useTranslation()
	const [searchValue, setSearchValue] = useState("")
	const options = OVERTIME_POLICIES.map(policy => ({
		value: policy,
		label: t(`views.employees.table.overtime_policies.${policy}`),
	}))

	return (
		<CheckboxListFilter
			label={ t("views.employees.table.overtime_policy") }
			selectAllLabel={ t("views.employees.table.status_select_all") }
			options={ options }
			searchValue={ searchValue }
			onSearchChange={ setSearchValue }
			selectedValues={ selectedPolicies }
			onSelectedValuesChange={ onSelectedPoliciesChange }
		/>
	)
}
