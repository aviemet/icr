import { useTranslation } from "react-i18next"

import { Box } from "@/components"
import { PersonTable } from "@/domains/Settings/People/Table"
import { SettingsPageHeader } from "@/domains/Settings/SettingsPageHeader"
import { withLayout } from "@/lib"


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
			/>
			<PersonTable records={ people } model="people" pagination={ pagination } />
		</Box>
	)
}

export default withLayout(PeopleIndex, "settings")
