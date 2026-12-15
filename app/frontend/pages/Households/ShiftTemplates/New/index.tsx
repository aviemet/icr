import { useTranslation } from "react-i18next"

import { ShiftTemplateFormPage } from "@/domains/Clients/ShiftTemplates/ShiftTemplateFormPage"
import { Routes } from "@/lib"

type NewShiftTemplateProps = {
	household: Schema.HouseholdsSchedule
	household_members: Schema.ClientsSchedule[]
	shift_template: Schema.ShiftTemplatesFormData
	directors: Schema.EmployeesPersisted[]
}

const NewHouseholdShiftTemplate = ({
	household,
	household_members: householdMembers,
	shift_template,
	directors,
}: NewShiftTemplateProps) => {
	const { t } = useTranslation()
	const title = t("views.shift_templates.new.title")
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
			method="post"
			action={ Routes.householdShiftTemplates(household.slug) }
			initialName={ shift_template.name ?? "" }
			submitLabel={ t("views.shift_templates.form.create") }
			cancelRoute={ Routes.household(household.slug, { tab: "templates" }) }
			previewClient={ previewClient }
			memberClients={ householdMembers }
			directors={ directors }
			defaultClientIds={ householdMembers.map(member => member.id) }
		/>
	)
}

export default NewHouseholdShiftTemplate
