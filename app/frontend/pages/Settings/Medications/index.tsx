import { MedicationSettings } from "@/domains/Settings/Medications/MedicationSettings"
import { type RequirementOption } from "@/domains/Settings/Medications/MedicationSettingsForm"
import { withLayout } from "@/lib"

interface MedicationSettingsPageProps {
	settings: Schema.Setting
	requirement_options: RequirementOption[]
	pharmacies: Schema.PharmaciesPersisted[]
}

const MedicationSettingsPage = ({ settings, requirement_options, pharmacies }: MedicationSettingsPageProps) => {
	return <MedicationSettings settings={ settings } requirementOptions={ requirement_options } pharmacies={ pharmacies } />
}

export default withLayout(MedicationSettingsPage, "settings")
