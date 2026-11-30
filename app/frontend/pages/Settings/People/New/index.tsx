import { useTranslation } from "react-i18next"

import { Box } from "@/components"
import { PersonForm } from "@/domains/Settings/People/Form"
import { FormBand, FormBandStack } from "@/features"
import { Routes, withLayout } from "@/lib"

import { SettingsPageHeader } from "../../SettingsPageHeader"

interface NewPersonProps {
	person: Schema.PeopleFormData
}

const NewPerson = ({ person }: NewPersonProps) => {
	const { t } = useTranslation()

	return (
		<Box>
			<SettingsPageHeader
				title={ t("views.settings.people.new") }
				description={ t("views.settings.people.new_description") }
			/>
			<FormBandStack>
				<FormBand
					title={ t("views.settings.people.identity_title") }
					description={ t("views.settings.people.identity_description") }
				>
					<PersonForm
						to={ Routes.settingsPeople() }
						person={ person }
					/>
				</FormBand>
			</FormBandStack>
		</Box>
	)
}

export default withLayout(NewPerson, "settings")
