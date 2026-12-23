import { useTranslation } from "react-i18next"

import { IspTemplateForm } from "@/domains/Settings/IspTemplates/IspTemplateForm"
import { RecordFormPage } from "@/features"
import { Routes, withLayout } from "@/lib"

interface EditIspTemplateProps {
	isp_template: Schema.IspTemplatesIndex
}

const EditIspTemplate = ({ isp_template }: EditIspTemplateProps) => {
	const { t } = useTranslation()
	const title = isp_template.name || t("views.settings.isp_templates.form_title_edit")

	return (
		<RecordFormPage
			title={ title }
			breadcrumbs={ [
				{ title: t("views.settings.isp_templates.title"), href: Routes.settingsIspTemplates() },
				{ title },
			] }
		>
			<IspTemplateForm ispTemplate={ isp_template } />
		</RecordFormPage>
	)
}

export default withLayout(EditIspTemplate, "settings")
