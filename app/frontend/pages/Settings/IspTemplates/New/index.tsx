import { useTranslation } from "react-i18next"

import { IspTemplateForm } from "@/domains/Settings/IspTemplates/IspTemplateForm"
import { RecordFormPage } from "@/features"
import { Routes, withLayout } from "@/lib"

const NewIspTemplate = () => {
	const { t } = useTranslation()
	const title = t("views.settings.isp_templates.form_title_create")

	return (
		<RecordFormPage
			title={ title }
			breadcrumbs={ [
				{ title: t("views.settings.isp_templates.title"), href: Routes.settingsIspTemplates() },
				{ title },
			] }
		>
			<IspTemplateForm />
		</RecordFormPage>
	)
}

export default withLayout(NewIspTemplate, "settings")
