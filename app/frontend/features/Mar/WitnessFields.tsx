import { useTranslation } from "react-i18next"

import { Grid, Stack, Text } from "@/components"
import { PasswordInput, Select } from "@/components/Inputs"

interface WitnessFieldsProps {
	witnessOptions: Schema.EmployeesMember[]
	description?: string
}

export function WitnessFields({ witnessOptions, description }: WitnessFieldsProps) {
	const { t } = useTranslation()
	const options = witnessOptions.map(employee => ({ value: employee.id, label: employee.full_name || employee.name }))

	return (
		<Stack gap="xs">
			<Text size="sm" fw={ 600 }>{ t("views.medications.witness.title") }</Text>
			<Text size="sm" c="dimmed">{ description ?? t("views.medications.witness.description") }</Text>
			<Grid>
				<Grid.Col span={ { xs: 12, sm: 6 } }>
					<Select
						name="witness_id"
						label={ t("views.medications.witness.name") }
						options={ options }
						searchable
						required
					/>
				</Grid.Col>
				<Grid.Col span={ { xs: 12, sm: 6 } }>
					<PasswordInput
						name="witness_password"
						label={ t("views.medications.witness.password") }
						autoComplete="off"
						required
					/>
				</Grid.Col>
			</Grid>
		</Stack>
	)
}
