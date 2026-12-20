import { useTranslation } from "react-i18next"

import { Section, Stack } from "@/components"
import { SettingsPageHeader } from "@/domains/Settings/SettingsPageHeader"

import { MedicationSettingsForm, type RequirementOption } from "./MedicationSettingsForm"
import { PharmaciesPanel } from "./PharmaciesPanel"

interface MedicationSettingsProps {
	settings: Schema.Setting
	requirementOptions: RequirementOption[]
	pharmacies: Schema.PharmaciesPersisted[]
}

export function MedicationSettings({ settings, requirementOptions, pharmacies }: MedicationSettingsProps) {
	const { t } = useTranslation()

	return (
		<Stack gap="md">
			<SettingsPageHeader
				title={ t("views.medications.settings.title") }
				description={ t("views.medications.settings.description") }
			/>
			<Section variant="panel">
				<MedicationSettingsForm settings={ settings } requirementOptions={ requirementOptions } />
			</Section>
			<PharmaciesPanel pharmacies={ pharmacies } />
		</Stack>
	)
}
