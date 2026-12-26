import { useTranslation } from "react-i18next"

import { Grid } from "@/components"
import { Form } from "@/components/Form"
import { NumberInput, TagsInput } from "@/components/Inputs"
import { SettingsPageHeader } from "@/domains/Settings/SettingsPageHeader"
import { SettingsSaveButton } from "@/domains/Settings/SettingsSaveButton"
import { FormBand, FormBandStack } from "@/features"
import { Routes } from "@/lib"

interface EvvSettingsFormProps {
	settings: Schema.Setting
}

export function EvvSettingsForm({ settings }: EvvSettingsFormProps) {
	const { t } = useTranslation()

	return (
		<Form
			action={ Routes.settingsPayrollEvv() }
			method="patch"
			initialData={ {
				settings: {
					evv_geofence_radius_meters: settings.evv_geofence_radius_meters,
					evv_early_clock_in_minutes: settings.evv_early_clock_in_minutes,
					evv_variance_threshold_minutes: settings.evv_variance_threshold_minutes,
					evv_revision_reasons: settings.evv_revision_reasons,
				},
			} }
		>
			<SettingsPageHeader
				title={ t("views.settings.payroll.evv.title") }
				description={ t("views.settings.payroll.evv.description") }
				actions={ <SettingsSaveButton /> }
			/>

			<FormBandStack>
				<FormBand
					title={ t("views.settings.payroll.evv.band_title") }
					description={ t("views.settings.payroll.evv.band_description") }
				>
					<Grid>
						<Grid.Col span={ { xs: 12, sm: 6, md: 4 } }>
							<NumberInput
								name="settings.evv_geofence_radius_meters"
								label={ t("views.settings.payroll.evv.geofence_radius") }
								min={ 25 }
								max={ 5000 }
							/>
						</Grid.Col>
						<Grid.Col span={ { xs: 12, sm: 6, md: 4 } }>
							<NumberInput
								name="settings.evv_early_clock_in_minutes"
								label={ t("views.settings.payroll.evv.early_clock_in") }
								min={ 0 }
								max={ 120 }
							/>
						</Grid.Col>
						<Grid.Col span={ { xs: 12, sm: 6, md: 4 } }>
							<NumberInput
								name="settings.evv_variance_threshold_minutes"
								label={ t("views.settings.payroll.evv.variance_threshold") }
								min={ 0 }
								max={ 240 }
							/>
						</Grid.Col>
					</Grid>
				</FormBand>
				<FormBand
					title={ t("views.settings.payroll.evv.reasons_title") }
					description={ t("views.settings.payroll.evv.reasons_description") }
				>
					<Grid>
						<Grid.Col span={ 12 }>
							<TagsInput
								name="settings.evv_revision_reasons"
								label={ t("views.settings.payroll.evv.reasons") }
								placeholder={ t("views.settings.payroll.evv.reasons_placeholder") }
							/>
						</Grid.Col>
					</Grid>
				</FormBand>
			</FormBandStack>
		</Form>
	)
}
