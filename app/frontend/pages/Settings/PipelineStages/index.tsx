import { useTranslation } from "react-i18next"

import { Box } from "@/components"
import { PipelineStages } from "@/domains/Settings/PipelineStages"
import { SettingsPageHeader } from "@/domains/Settings/SettingsPageHeader"
import { FormBandStack } from "@/features"
import { withLayout } from "@/lib"

export interface PipelineStagesSettingsProps {
	pipeline_stages: Schema.EmployeePipelineStagesIndex[]
}

const PipelineStagesSettings = ({ pipeline_stages }: PipelineStagesSettingsProps) => {
	const { t } = useTranslation()

	return (
		<Box>
			<SettingsPageHeader
				title={ t("views.settings.pipeline_stages.page_title") }
				description={ t("views.settings.pipeline_stages.page_description") }
			/>
			<FormBandStack>
				<PipelineStages pipelineStages={ pipeline_stages } />
			</FormBandStack>
		</Box>
	)
}

export default withLayout(PipelineStagesSettings, "settings")
