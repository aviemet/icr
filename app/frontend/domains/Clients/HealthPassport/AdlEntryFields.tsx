import { useTranslation } from "react-i18next"

import { Grid } from "@/components"
import { HiddenInput, Select, TextInput } from "@/components/Inputs"
import { type HealthPassportActivity } from "@/types/HealthPassportActivity"
import { HEALTH_PASSPORT_ASSISTANCE_LEVELS } from "@/types/HealthPassportAssistanceLevel"

interface AdlEntryFieldsProps {
	index: number
	activity: HealthPassportActivity
}

export function AdlEntryFields({ index, activity }: AdlEntryFieldsProps) {
	const { t } = useTranslation()
	const prefix = `health_passport.adl_entries.${index}`
	const levelOptions = HEALTH_PASSPORT_ASSISTANCE_LEVELS.map(level => ({
		value: level,
		label: t(`views.clients.show.health_passport.levels.${level}`),
	}))

	return (
		<Grid align="flex-end">
			<HiddenInput name={ `${prefix}.id` } />
			<HiddenInput name={ `${prefix}.activity` } />
			<Grid.Col span={ { xs: 12, sm: 6, md: 4 } }>
				<Select
					name={ `${prefix}.assistance_level` }
					label={ t(`views.clients.show.health_passport.activities.${activity}`) }
					placeholder={ t("views.clients.show.health_passport.not_applicable") }
					options={ levelOptions }
					clearable
				/>
			</Grid.Col>
			<Grid.Col span={ { xs: 12, sm: 6, md: 4 } }>
				<TextInput
					name={ `${prefix}.equipment` }
					label={ t("views.clients.show.health_passport.columns.equipment") }
				/>
			</Grid.Col>
			<Grid.Col span={ { xs: 12, sm: 12, md: 4 } }>
				<TextInput
					name={ `${prefix}.notes` }
					label={ t("views.clients.show.health_passport.columns.notes") }
				/>
			</Grid.Col>
		</Grid>
	)
}
