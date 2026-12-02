import { Checkbox, Stack } from "@mantine/core"
import { useTranslation } from "react-i18next"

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

	return (
		<Stack gap="xs" maw={ 220 }>
			{ ELIGIBILITY_OPTIONS.map(option => (
				<Checkbox
					key={ option.value }
					label={ t(`views.employees.table.${option.labelKey}`) }
					checked={ value === option.value }
					onChange={ event => onChange(event.currentTarget.checked ? option.value : "") }
				/>
			)) }
		</Stack>
	)
}
