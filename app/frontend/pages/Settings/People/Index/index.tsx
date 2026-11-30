import { useTranslation } from "react-i18next"

import { Box, Button, Link } from "@/components"
import { PlusIcon } from "@/components/Icons"
import { PersonTable } from "@/domains/Settings/People/Table"
import { Routes, withLayout } from "@/lib"

import { SettingsPageHeader } from "../../SettingsPageHeader"

interface PersonIndexProps {
	people: Schema.PeopleIndex[]
	pagination: Schema.Pagination
}

const PeopleIndex = ({ people, pagination }: PersonIndexProps) => {
	const { t } = useTranslation()

	return (
		<Box>
			<SettingsPageHeader
				title={ t("views.settings.people.title") }
				description={ t("views.settings.people.description") }
				actions={ (
					<Button
						component={ Link }
						href={ Routes.newSettingsPerson() }
						leftSection={ <PlusIcon size={ 16 } /> }
					>
						{ t("views.settings.people.new") }
					</Button>
				) }
			/>
			<PersonTable records={ people } model="people" pagination={ pagination } />
		</Box>
	)
}

export default withLayout(PeopleIndex, "settings")
