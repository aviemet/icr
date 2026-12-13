import { TemplatesPanel } from "@/domains/Clients/ShiftTemplates/TemplatesPanel"
import { Routes } from "@/lib"

type TemplatesProps = {
	client: Schema.ClientsShow
}

export default function Templates({ client }: TemplatesProps) {
	const memberClients = client.household?.clients
	const householdOwned = Boolean(client.household)

	return (
		<TemplatesPanel
			client={ client }
			memberClients={ householdOwned ? memberClients : undefined }
			templates={ client.shift_templates ?? [] }
			newHref={ householdOwned && client.household
				? Routes.newHouseholdShiftTemplate(client.household.slug)
				: Routes.newClientShiftTemplate(client.slug) }
			editHref={ templateId => householdOwned && client.household
				? Routes.editHouseholdShiftTemplate(client.household.slug, templateId)
				: Routes.editClientShiftTemplate(client.slug, templateId) }
			destroyHref={ templateId => householdOwned && client.household
				? Routes.householdShiftTemplate(client.household.slug, templateId)
				: Routes.clientShiftTemplate(client.slug, templateId) }
		/>
	)
}
