import { useTranslation } from "react-i18next"

import { Grid } from "@/components"
import { Form } from "@/components/Form"
import { BrandColorInput, LanguageInput } from "@/components/Inputs"
import {
	CurrenciesDropdown,
	TimezonesDropdown,
} from "@/components/Inputs/Dropdowns"
import { SettingsPageHeader } from "@/domains/Settings/SettingsPageHeader"
import { SettingsSaveButton } from "@/domains/Settings/SettingsSaveButton"
import { FormBand, FormBandStack } from "@/features"
import { Routes } from "@/lib"
import { DEFAULT_BRAND_COLOR } from "@/lib/brandColor"

interface GeneralFormProps {
	settings: Schema.Setting
}

export function GeneralForm({ settings }: GeneralFormProps) {
	const { t } = useTranslation()

	return (
		<Form
			action={ Routes.settings() }
			method="patch"
			initialData={ { settings } }
		>
			<SettingsPageHeader
				title={ t("views.settings.general.title") }
				description={ t("views.settings.general.description") }
				actions={ <SettingsSaveButton /> }
			/>

			<FormBandStack>
				<FormBand
					title={ t("views.settings.general.locale_band_title") }
					description={ t("views.settings.general.locale_band_description") }
				>
					<Grid>
						<Grid.Col span={ { xs: 12, sm: 6, md: 4 } }>
							<LanguageInput
								label={ t("views.settings.general.default_language") }
								name="settings.default_language"
								allowOther={ false }
							/>
						</Grid.Col>
						<Grid.Col span={ { xs: 12, sm: 6, md: 4 } }>
							<CurrenciesDropdown
								label={ t("views.settings.general.default_currency") }
								name="settings.default_currency"
							/>
						</Grid.Col>
						<Grid.Col span={ { xs: 12, sm: 6, md: 4 } }>
							<TimezonesDropdown
								label={ t("views.settings.general.default_timezone") }
								name="settings.default_timezone"
							/>
						</Grid.Col>
					</Grid>
				</FormBand>

				<FormBand
					title={ t("views.settings.general.brand_band_title") }
					description={ t("views.settings.general.brand_band_description") }
				>
					<Grid>
						<Grid.Col span={ { xs: 12, sm: 6, md: 4 } }>
							<BrandColorInput
								label={ t("views.settings.general.primary_color") }
								name="settings.primary_color"
								initialValue={ settings.primary_color || DEFAULT_BRAND_COLOR }
							/>
						</Grid.Col>
					</Grid>
				</FormBand>
			</FormBandStack>
		</Form>
	)
}
