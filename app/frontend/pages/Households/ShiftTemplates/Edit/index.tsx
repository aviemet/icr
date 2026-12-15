import { useTranslation } from "react-i18next"

import { ShiftTemplateFormPage } from "@/domains/Clients/ShiftTemplates/ShiftTemplateFormPage"
import { Routes } from "@/lib"

type EditShiftTemplateProps = {
	household: Schema.HouseholdsSchedule
	household_members: Schema.ClientsSchedule[]
	shift_template: Schema.ShiftTemplatesEdit
	directors: Schema.EmployeesPersisted[]
}

const EditHouseholdShiftTemplate = ({
	household,
	household_members: householdMembers,
	shift_template,
	directors,
}: EditShiftTemplateProps) => {
	const { t } = useTranslation()
	const title = t("views.shift_templates.edit.title")
	const previewClient = householdMembers[0] ?? household.clients[0]

	return (
		<ShiftTemplateFormPage
			title={ title }
			description={ household.name }
			breadcrumbs={ [
				{ title: t("views.households.index.title"), href: Routes.households() },
				{ title: household.name, href: Routes.household(household.slug, { tab: "templates" }) },
				{ title },
			] }
			method="put"
			action={ Routes.householdShiftTemplate(household.slug, shift_template.id) }
			initialName={ shift_template.name ?? "" }
			submitLabel={ t("views.shift_templates.form.update") }
			cancelRoute={ Routes.household(household.slug, { tab: "templates" }) }
			previewClient={ previewClient }
			memberClients={ householdMembers }
			directors={ directors }
			entries={ shift_template.shift_template_entries }
			defaultClientIds={ householdMembers.map(member => member.id) }
		/>
	)
}

export default EditHouseholdShiftTemplate
