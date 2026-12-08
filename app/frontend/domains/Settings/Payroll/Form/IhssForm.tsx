import { useTranslation } from "react-i18next"

import { Grid } from "@/components"
import { Form } from "@/components/Form"
import { SettingsPageHeader } from "@/domains/Settings/SettingsPageHeader"
import { SettingsSaveButton } from "@/domains/Settings/SettingsSaveButton"
import { FormBand, FormBandStack } from "@/features"
import { Routes } from "@/lib"

import { Ihss } from "./Ihss"

interface IhssFormProps {
	settings: Schema.Setting
	serviceTypes?: Schema.ServiceType[]
}

export function IhssForm({ settings, serviceTypes = [] }: IhssFormProps) {
	const { t } = useTranslation()

	return (
		<Form
			action={ Routes.settingsPayrollIhss() }
			method="patch"
			initialData={ { settings } }
		>
			<SettingsPageHeader
				title={ t("views.settings.payroll.ihss.title") }
				description={ t("views.settings.payroll.ihss.description") }
				actions={ <SettingsSaveButton /> }
			/>

			<FormBandStack>
				<FormBand
					title={ t("views.settings.payroll.ihss.band_title") }
					description={ t("views.settings.payroll.ihss.band_description") }
				>
					<Grid>
						<Ihss serviceTypes={ serviceTypes } />
					</Grid>
				</FormBand>
			</FormBandStack>
		</Form>
	)
}
