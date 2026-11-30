import { useTranslation } from "react-i18next"

import { NewIcon } from "@/components/Icons"
import { ShiftTemplateTable } from "@/domains/ShiftTemplates/Table"
import { IndexPageTemplate } from "@/features"
import { Routes } from "@/lib"

interface ShiftTemplateIndexProps {
	shift_templates: Schema.ShiftTemplatesIndex[]
	pagination: Schema.Pagination
}

const ShiftTemplatesIndex = ({ shift_templates, pagination }: ShiftTemplateIndexProps) => {
	const { t } = useTranslation()

	return (
		<IndexPageTemplate
			title={ t("views.shift_templates.index.title") }
			model="shift_templates"
			pagination={ pagination }
			deleteRoute={ Routes.shiftTemplates() }
			actions={ [
				{ label: t("views.shift_templates.index.new"), href: Routes.newShiftTemplate(), icon: <NewIcon /> },
			] }
		>
			<ShiftTemplateTable records={ shift_templates } model="shift_templates" />
		</IndexPageTemplate>
	)
}

export default ShiftTemplatesIndex
