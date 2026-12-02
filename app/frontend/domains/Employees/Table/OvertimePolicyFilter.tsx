import { Checkbox, Stack } from "@mantine/core"
import { useTranslation } from "react-i18next"

const OVERTIME_POLICIES = ["standard", "personal_attendant"] as const

export function OvertimePolicyFilter({
	selectedPolicies,
	onSelectedPoliciesChange,
}: {
	selectedPolicies: string[]
	onSelectedPoliciesChange: (value: string[]) => void
}) {
	const { t } = useTranslation()

	const togglePolicy = (policy: string, checked: boolean) => {
		if(checked) {
			onSelectedPoliciesChange([...selectedPolicies, policy])
			return
		}

		onSelectedPoliciesChange(selectedPolicies.filter(selected => selected !== policy))
	}

	return (
		<Stack gap="xs" maw={ 220 }>
			{ OVERTIME_POLICIES.map(policy => (
				<Checkbox
					key={ policy }
					label={ t(`views.employees.table.overtime_policies.${policy}`) }
					checked={ selectedPolicies.includes(policy) }
					onChange={ event => togglePolicy(policy, event.currentTarget.checked) }
				/>
			)) }
		</Stack>
	)
}
