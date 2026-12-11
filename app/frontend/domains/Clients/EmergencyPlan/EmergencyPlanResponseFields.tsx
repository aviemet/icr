import { useTranslation } from "react-i18next"

import { Grid } from "@/components"
import { HiddenInput, TextInput, Textarea } from "@/components/Inputs"

interface EmergencyPlanResponseFieldsProps {
	index: number
	kind: string
}

export function EmergencyPlanResponseFields({ index, kind }: EmergencyPlanResponseFieldsProps) {
	const { t } = useTranslation()
	const prefix = `emergency_plan.responses.${index}`

	return (
		<Grid>
			<HiddenInput name={ `${prefix}.id` } />
			<HiddenInput name={ `${prefix}.kind` } />
			<HiddenInput name={ `${prefix}.position` } />
			<HiddenInput name={ `${prefix}._destroy` } />
			{ kind === "other" && (
				<Grid.Col span={ { xs: 12, sm: 6, md: 4 } }>
					<TextInput
						name={ `${prefix}.label` }
						label={ t("views.clients.show.emergency.response_label") }
					/>
				</Grid.Col>
			) }
			<Grid.Col span={ 12 }>
				<Textarea
					name={ `${prefix}.description` }
					label={ kind === "other"
						? t("views.clients.show.emergency.response_description")
						: t(`views.clients.show.emergency.kinds.${kind}`) }
				/>
			</Grid.Col>
		</Grid>
	)
}
