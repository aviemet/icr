import { useTranslation } from "react-i18next"

import { Title, Page, Section } from "@/components"
import { ShiftTemplateForm } from "@/domains/ShiftTemplates/Form"
import { Routes } from "@/lib"

interface EditShiftTemplateProps {
	shift_template: Schema.ShiftTemplatesEdit
}

const EditShiftTemplate = ({ shift_template }: EditShiftTemplateProps) => {
	const { t } = useTranslation()
	const title = t("views.shift_templates.edit.title")

	return (
		<Page title={ title } breadcrumbs={ [
			{ title: t("views.shift_templates.index.title"), href: Routes.shiftTemplates() },
			{ title: t("views.shift_templates.show.title"), href: Routes.shiftTemplate(shift_template.id) },
			{ title, href: window.location.href },
		] }>
			<Section>
				<Title>{ title }</Title>

				<ShiftTemplateForm
					method="put"
					to={ Routes.shiftTemplate(shift_template.id) }
					shift_template={ shift_template }
				/>
			</Section>
		</Page>
	)
}

export default EditShiftTemplate
