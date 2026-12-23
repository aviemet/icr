import { useTranslation } from "react-i18next"

import { Grid } from "@/components"
import { Form } from "@/components/Form"
import { Switch } from "@/components/Inputs"
import { SettingsPageHeader } from "@/domains/Settings/SettingsPageHeader"
import { SettingsSaveButton } from "@/domains/Settings/SettingsSaveButton"
import { FormBand, FormBandStack } from "@/features"
import { Routes } from "@/lib"

interface ServiceNotesFormProps {
	settings: Schema.Setting
}

export function ServiceNotesForm({ settings }: ServiceNotesFormProps) {
	const { t } = useTranslation()

	return (
		<Form
			action={ Routes.settingsCompanyServiceNotes() }
			method="patch"
			initialData={ {
				settings: {
					service_note_attestation_required: settings.service_note_attestation_required,
				},
			} }
		>
			<SettingsPageHeader
				title={ t("views.settings.company.service_notes_title") }
				description={ t("views.settings.company.service_notes_description") }
				actions={ <SettingsSaveButton /> }
			/>

			<FormBandStack>
				<FormBand
					title={ t("views.settings.company.service_notes_signature_band_title") }
					description={ t("views.settings.company.service_notes_signature_band_description") }
				>
					<Grid>
						<Grid.Col span={ { xs: 12, sm: 8, md: 6 } }>
							<Switch
								name="settings.service_note_attestation_required"
								label={ t("views.settings.company.service_note_attestation_required_label") }
								description={ t("views.settings.company.service_note_attestation_required_description") }
							/>
						</Grid.Col>
					</Grid>
				</FormBand>
			</FormBandStack>
		</Form>
	)
}
