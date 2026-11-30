import { useTranslation } from "react-i18next"

import { Box, Group, Link, Text } from "@/components"
import { EditButton } from "@/components/Button"
import { FormBand, FormBandStack } from "@/features"
import { Routes, withLayout } from "@/lib"

import { SettingsPageHeader } from "../../SettingsPageHeader"

interface ShowPersonProps {
	person: Schema.PeopleShow
}

const ShowPerson = ({ person }: ShowPersonProps) => {
	const { t } = useTranslation()
	const title = person?.name || t("views.settings.people.person")

	return (
		<Box>
			<SettingsPageHeader
				title={ title }
				description={ t("views.settings.people.show_description") }
				actions={ (
					<Group gap="xs">
						<EditButton href={ Routes.editSettingsPerson(person.slug) } label={ title } />
						<Link
							href={ Routes.settingsPeople() }
							as="button"
							buttonProps={ { variant: "light", size: "sm" } }
						>
							{ t("views.settings.people.back") }
						</Link>
					</Group>
				) }
			/>
			<FormBandStack>
				<FormBand
					title={ t("views.settings.people.details_title") }
					description={ t("views.settings.people.details_description") }
				>
					<Text size="sm">
						{ t("views.settings.people.role") }: { person.agency_role || "-" }
					</Text>
				</FormBand>
			</FormBandStack>
		</Box>
	)
}

export default withLayout(ShowPerson, "settings")
