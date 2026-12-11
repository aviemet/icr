import { useTranslation } from "react-i18next"

import { Grid, Stack } from "@/components"
import { Form } from "@/components/Form"
import { RegionalCenterSelect, Switch, TextInput } from "@/components/Inputs"
import { SettingsPageHeader } from "@/domains/Settings/SettingsPageHeader"
import { SettingsSaveButton } from "@/domains/Settings/SettingsSaveButton"
import { FormBand, FormBandStack } from "@/features"
import { Routes } from "@/lib"

import {
	AddressDraftFields,
	AddressFields,
	ContactAttributesList,
	PhoneDraftFields,
	PhoneFields,
} from "./ContactAttributesList"
import { CompanyLogos } from "./Logos"
import { SirTemplateSettings } from "./SirTemplateSettings"

interface CompanyFormProps {
	company: Schema.CompaniesShow
	regionalCenterOptions?: Schema.RegionalCentersOptions[]
}

const emptyAddress = {
	name: "",
	address: "",
	address_2: "",
	city: "",
	region: "",
	postal: "",
	country: "",
	notes: "",
	category_id: "",
}

const emptyPhone = {
	name: "",
	number: "",
	extension: "",
	notes: "",
	category_id: "",
}

export function CompanyForm({
	company,
	regionalCenterOptions = [],
}: CompanyFormProps) {
	const { t } = useTranslation()
	const contact = company.contact
	const addresses = company.addresses?.length ? company.addresses : (contact?.addresses || [])
	const phones = company.phones?.length ? company.phones : (contact?.phones || [])

	return (
		<Form
			action={ Routes.settingsCompany() }
			method="patch"
			initialData={ {
				company: {
					name: company.name,
					regional_center_id: company.regional_center_id ?? "",
					vendor_number: company.vendor_number ?? "",
					vendor_type: company.vendor_type ?? "",
					vendor_licensed: company.vendor_licensed ?? false,
					contact_attributes: {
						id: contact?.id,
						addresses_attributes: addresses,
						phones_attributes: phones,
					},
				},
			} }
		>
			<SettingsPageHeader
				title={ t("views.settings.company.title") }
				description={ t("views.settings.company.description") }
				actions={ (
					<SettingsSaveButton>
						{ t("views.settings.company.save") }
					</SettingsSaveButton>
				) }
			/>

			<FormBandStack>
				<FormBand
					title={ t("views.settings.company.name_band_title") }
					description={ t("views.settings.company.name_band_description") }
				>
					<Stack gap="md">
						<Grid>
							<Grid.Col span={ { xs: 12, sm: 6, md: 4 } }>
								<TextInput
									name="company.name"
									label={ t("views.settings.company.name_label") }
									required
								/>
							</Grid.Col>
						</Grid>
						<Grid>
							<Grid.Col span={ { xs: 12, sm: 6, md: 4 } }>
								<RegionalCenterSelect
									name="company.regional_center_id"
									label={ t("views.settings.company.regional_center_label") }
									centers={ regionalCenterOptions }
								/>
							</Grid.Col>
						</Grid>
						<Grid>
							<Grid.Col span={ { xs: 12, sm: 6, md: 4 } }>
								<TextInput
									name="company.vendor_number"
									label={ t("views.settings.company.vendor_number") }
								/>
							</Grid.Col>
							<Grid.Col span={ { xs: 12, sm: 6, md: 4 } }>
								<TextInput
									name="company.vendor_type"
									label={ t("views.settings.company.vendor_type") }
								/>
							</Grid.Col>
							<Grid.Col span={ { xs: 12, sm: 6, md: 4 } }>
								<Switch
									name="company.vendor_licensed"
									label={ t("views.settings.company.vendor_licensed") }
								/>
							</Grid.Col>
						</Grid>
					</Stack>
				</FormBand>

				<ContactAttributesList
					basePath="company.contact_attributes.addresses_attributes"
					title={ t("views.settings.company.addresses_title") }
					addLabel={ t("views.settings.company.addresses_add") }
					emptyLabel={ t("views.settings.company.addresses_empty") }
					initialItems={ addresses }
					emptyData={ emptyAddress }
					draftFields={ AddressDraftFields }
				>
					{ (_index, namePrefix) => <AddressFields namePrefix={ namePrefix } /> }
				</ContactAttributesList>

				<ContactAttributesList
					basePath="company.contact_attributes.phones_attributes"
					title={ t("views.settings.company.phones_title") }
					addLabel={ t("views.settings.company.phones_add") }
					emptyLabel={ t("views.settings.company.phones_empty") }
					initialItems={ phones }
					emptyData={ emptyPhone }
					draftFields={ PhoneDraftFields }
				>
					{ (_index, namePrefix) => <PhoneFields namePrefix={ namePrefix } /> }
				</ContactAttributesList>

				<CompanyLogos company={ company } />
				<SirTemplateSettings company={ company } />
			</FormBandStack>
		</Form>
	)
}
