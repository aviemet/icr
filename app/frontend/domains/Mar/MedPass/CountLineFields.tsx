import { useTranslation } from "react-i18next"

import { Grid, Paper, Text } from "@/components"
import { useFormField } from "@/components/Form"
import { NumberInput, Textarea } from "@/components/Inputs"
import { formatQuantity } from "@/features/Mar"

import { type MedPassPrescription } from "./medPass"

interface CountLineFieldsProps {
	prescription: MedPassPrescription
}

export function CountLineFields({ prescription }: CountLineFieldsProps) {
	const { t } = useTranslation()
	const [counted] = useFormField(`lines.${prescription.id}.counted`)
	const expected = prescription.on_hand ?? 0
	const countedNumber = typeof counted === "number" ? counted : typeof counted === "string" && counted !== "" ? Number(counted) : null
	const differs = countedNumber !== null && countedNumber !== expected

	return (
		<Paper withBorder p="sm" radius="sm">
			<Grid align="flex-end">
				<Grid.Col span={ { xs: 12, sm: 6 } }>
					<Text fw={ 600 }>{ prescription.medication_name }</Text>
					<Text size="sm" c="dimmed">
						{ t("views.medications.counts.expected", { count: formatQuantity(expected) }) }
					</Text>
				</Grid.Col>
				<Grid.Col span={ { xs: 12, sm: 6 } }>
					<NumberInput
						name={ `lines.${prescription.id}.counted` }
						label={ t("views.medications.counts.counted") }
						min={ 0 }
						decimalScale={ 2 }
						required
					/>
				</Grid.Col>
				{ differs && countedNumber !== null && (
					<Grid.Col span={ 12 }>
						<Textarea
							name={ `lines.${prescription.id}.explanation` }
							label={ t("views.medications.counts.explanation", {
								difference: formatQuantity(countedNumber - expected, true),
							}) }
							minRows={ 2 }
							required
						/>
					</Grid.Col>
				) }
			</Grid>
		</Paper>
	)
}
