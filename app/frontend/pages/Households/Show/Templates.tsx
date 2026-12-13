import { TemplatesPanel } from "@/domains/Clients/ShiftTemplates/TemplatesPanel"
import { Routes } from "@/lib"

type TemplatesProps = {
	household: Schema.HouseholdsShow
}

export default function Templates({ household }: TemplatesProps) {
	const memberClients = household.clients
	const previewClient = memberClients[0]

	return (
		<TemplatesPanel
			client={ previewClient }
			memberClients={ memberClients }
			templates={ household.shift_templates ?? [] }
			newHref={ Routes.newHouseholdShiftTemplate(household.slug) }
			editHref={ templateId => Routes.editHouseholdShiftTemplate(household.slug, templateId) }
			destroyHref={ templateId => Routes.householdShiftTemplate(household.slug, templateId) }
		/>
	)
}
