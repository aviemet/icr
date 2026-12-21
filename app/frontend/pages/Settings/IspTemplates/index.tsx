import { useTranslation } from "react-i18next"

import { Box } from "@/components"
import { IspTemplates } from "@/domains/Settings/IspTemplates"
import { SettingsPageHeader } from "@/domains/Settings/SettingsPageHeader"
import { FormBandStack } from "@/features"
import { withLayout } from "@/lib"

interface IspTemplatesSettingsProps {
	isp_templates: Schema.IspTemplatesIndex[]
}

const IspTemplatesSettings = ({ isp_templates }: IspTemplatesSettingsProps) => {
	const { t } = useTranslation()

	return (
		<Box>
			<SettingsPageHeader
				title={ t("views.settings.isp_templates.title") }
				description={ t("views.settings.isp_templates.description") }
			/>
			<FormBandStack>
				<IspTemplates ispTemplates={ isp_templates } />
			</FormBandStack>
		</Box>
	)
}

export default withLayout(IspTemplatesSettings, "settings")
