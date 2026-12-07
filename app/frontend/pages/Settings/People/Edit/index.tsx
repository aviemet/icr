import { useTranslation } from "react-i18next"

import { Box } from "@/components"
import { PersonForm } from "@/domains/Settings/People/Form"
import { SettingsPageHeader } from "@/domains/Settings/SettingsPageHeader"
import { FormBand, FormBandStack } from "@/features"
import { Routes, withLayout } from "@/lib"


interface EditPersonProps {
	person: Schema.PeopleFormData
}

const EditPerson = ({ person }: EditPersonProps) => {
	const { t } = useTranslation()
	const name = person.name || t("views.settings.people.person")

	return (
		<Box>
			<SettingsPageHeader
				title={ t("views.settings.people.edit_title", { name }) }
				description={ t("views.settings.people.edit_description") }
			/>
			<FormBandStack>
				<FormBand
					title={ t("views.settings.people.identity_title") }
					description={ t("views.settings.people.identity_description") }
				>
					<PersonForm
						method="put"
						to={ Routes.settingsPerson(person.slug!) }
						person={ person }
					/>
				</FormBand>
			</FormBandStack>
		</Box>
	)
}

export default withLayout(EditPerson, "settings")
