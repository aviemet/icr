import { useTranslation } from "react-i18next"

import { ShiftTemplateFormPage } from "@/domains/Clients/ShiftTemplates/ShiftTemplateFormPage"
import { Routes } from "@/lib"

type NewShiftTemplateProps = {
	client: Schema.ClientsSchedule
	household_members?: Schema.ClientsSchedule[]
	shift_template: Schema.ShiftTemplatesFormData
	directors: Schema.EmployeesPersisted[]
}

const NewShiftTemplate = ({ client, household_members = [], shift_template, directors }: NewShiftTemplateProps) => {
	const { t } = useTranslation()
	const title = t("views.shift_templates.new.title")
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
			method="post"
			action={ Routes.clientShiftTemplates(client.slug) }
			initialName={ shift_template.name ?? "" }
			submitLabel={ t("views.shift_templates.form.create") }
			cancelRoute={ Routes.client(client.slug, { tab: "templates" }) }
			previewClient={ client }
			memberClients={ memberClients }
			directors={ directors }
			defaultClientIds={ memberClients?.map(member => member.id) ?? [client.id] }
		/>
	)
}

export default NewShiftTemplate
