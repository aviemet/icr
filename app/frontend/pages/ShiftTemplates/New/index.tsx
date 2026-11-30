import { useTranslation } from "react-i18next"

import { Title, Page, Section } from "@/components"
import { ShiftTemplateForm } from "@/domains/ShiftTemplates/Form"
import { Routes } from "@/lib"

interface NewShiftTemplateProps {
	shift_template: Schema.ShiftTemplatesFormData
}

const NewShiftTemplate = ({ ...data }: NewShiftTemplateProps) => {
	const { t } = useTranslation()
	const title = t("views.shift_templates.new.title")

	return (
		<Page title={ title } breadcrumbs={ [
			{ title: t("views.shift_templates.index.title"), href: Routes.shiftTemplates() },
			{ title: t("views.shift_templates.new.title"), href: window.location.href },
		] }>

			<Section>
				<Title>{ title }</Title>

				<ShiftTemplateForm
					to={ Routes.shiftTemplates() }
					{ ...data }
				/>
			</Section>

		</Page>
	)
}

export default NewShiftTemplate
