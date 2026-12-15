import { useTranslation } from "react-i18next"

import { ShiftTemplateFormPage } from "@/domains/Clients/ShiftTemplates/ShiftTemplateFormPage"
import { Routes } from "@/lib"

type EditShiftTemplateProps = {
	client: Schema.ClientsSchedule
	household_members?: Schema.ClientsSchedule[]
	shift_template: Schema.ShiftTemplatesEdit
	directors: Schema.EmployeesPersisted[]
}

const EditShiftTemplate = ({ client, household_members = [], shift_template, directors }: EditShiftTemplateProps) => {
	const { t } = useTranslation()
	const title = t("views.shift_templates.edit.title")
	const memberClients = household_members.length > 0 ? household_members : undefined

	return (
		<ShiftTemplateFormPage
			title={ title }
			description={ client.full_name }
			breadcrumbs={ [
				{ title: t("views.clients.index.title"), href: Routes.clients() },
				{ title: client.full_name, href: Routes.client(client.slug, { tab: "templates" }) },
				{ title },
			] }
			method="put"
			action={ Routes.clientShiftTemplate(client.slug, shift_template.id) }
			initialName={ shift_template.name ?? "" }
			submitLabel={ t("views.shift_templates.form.update") }
			cancelRoute={ Routes.client(client.slug, { tab: "templates" }) }
			previewClient={ client }
			memberClients={ memberClients }
			directors={ directors }
			entries={ shift_template.shift_template_entries }
			defaultClientIds={ memberClients?.map(member => member.id) ?? [client.id] }
		/>
	)
}

export default EditShiftTemplate
