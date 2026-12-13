import { useTranslation } from "react-i18next"

import { Grid } from "@/components"
import { Form } from "@/components/Form"
import { SettingsPageHeader } from "@/domains/Settings/SettingsPageHeader"
import { SettingsSaveButton } from "@/domains/Settings/SettingsSaveButton"
import { FormBand, FormBandStack } from "@/features"
import { Routes } from "@/lib"

import { SirTemplateSettings } from "./SirTemplateSettings"
import { SirTitleFormatInput } from "./SirTitleFormatInput"

interface IncidentReportsFormProps {
	company: Schema.CompaniesShow
	settings: Schema.Setting
}

export function IncidentReportsForm({ company, settings }: IncidentReportsFormProps) {
	const { t } = useTranslation()

	return (
		<Form
			action={ Routes.settingsCompanyIncidentReports() }
			method="patch"
			initialData={ {
				settings: {
					sir_title_format: settings.sir_title_format,
				},
			} }
		>
			<SettingsPageHeader
				title={ t("views.settings.company.incident_reports_title") }
				description={ t("views.settings.company.incident_reports_description") }
				actions={ <SettingsSaveButton /> }
			/>

			<FormBandStack>
				<FormBand
					title={ t("views.settings.company.sir_title_band_title") }
					description={ t("views.settings.company.sir_title_band_description") }
				>
					<Grid>
						<Grid.Col span={ { xs: 12, sm: 8, md: 8 } }>
							<SirTitleFormatInput />
						</Grid.Col>
					</Grid>
				</FormBand>
				<SirTemplateSettings company={ company } />
			</FormBandStack>
		</Form>
	)
}
