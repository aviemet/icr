import { useTranslation } from "react-i18next"

import { Box } from "@/components"
import { ComplianceFormTemplatesTable } from "@/domains/Settings/ComplianceFormTemplates/Table"
import { SettingsPageHeader } from "@/domains/Settings/SettingsPageHeader"
import { withLayout } from "@/lib"

interface ComplianceFormTemplatesIndexProps {
	form_templates: Schema.ComplianceFormTemplatesIndex[]
}

const ComplianceFormTemplatesIndex = ({ form_templates }: ComplianceFormTemplatesIndexProps) => {
	const { t } = useTranslation()

	return (
		<Box>
			<SettingsPageHeader
				title={ t("views.settings.compliance_form_templates.title") }
				description={ t("views.settings.compliance_form_templates.description") }
			/>
			<ComplianceFormTemplatesTable formTemplates={ form_templates } />
		</Box>
	)
}

export default withLayout(ComplianceFormTemplatesIndex, "settings")
