import { useTranslation } from "react-i18next"

import { Box, Button, Link } from "@/components"
import { PlusIcon } from "@/components/Icons"
import { JobTitleTable } from "@/domains/Settings/JobTitles/Table"
import { SettingsPageHeader } from "@/domains/Settings/SettingsPageHeader"
import { Routes, withLayout } from "@/lib"


interface JobTitleIndexProps {
	job_titles: Schema.EmployeeJobTitlesIndex[]
}

const JobTitlesIndex = ({ job_titles }: JobTitleIndexProps) => {
	const { t } = useTranslation()

	return (
		<Box>
			<SettingsPageHeader
				title={ t("views.settings.job_titles.title") }
				description={ t("views.settings.job_titles.description") }
				actions={
					<Button
						component={ Link }
						href={ Routes.newSettingsJobTitle() }
						leftSection={ <PlusIcon size={ 16 } /> }
					>
						{ t("views.settings.job_titles.new") }
					</Button>
				}
			/>
			<JobTitleTable records={ job_titles } />
		</Box>
	)
}

export default withLayout(JobTitlesIndex, "settings")
