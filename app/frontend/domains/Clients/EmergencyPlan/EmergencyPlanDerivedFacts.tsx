import { useTranslation } from "react-i18next"

import { Presence } from "@/components"
import { DefinitionItem, DefinitionList, FormBand } from "@/features"
import { languageLabel } from "@/lib/languages"

import { formatAddress, takesMedications } from "./emergencyPlanDrafts"

interface EmergencyPlanDerivedFactsProps {
	client: Schema.ClientsShow
}

export function EmergencyPlanDerivedFacts({ client }: EmergencyPlanDerivedFactsProps) {
	const { t } = useTranslation()
	const allergies = (client.allergies ?? []).filter(allergy => allergy.active).map(allergy => allergy.name)

	return (
		<FormBand title={ t("views.clients.show.emergency.derived") }>
			<DefinitionList>
				<DefinitionItem
					label={ t("views.clients.show.emergency.address") }
					value={ <Presence>{ formatAddress(client) }</Presence> }
					fullWidth
				/>
				<DefinitionItem
					label={ t("views.common.language.preferred") }
					value={ languageLabel(client.preferred_language) }
				/>
				<DefinitionItem
					label={ t("views.clients.show.overview.preferred_hospital") }
					value={ <Presence>{ client.preferred_hospital }</Presence> }
				/>
				<DefinitionItem
					label={ t("views.clients.show.emergency.coverage_24") }
					value={ client.requires_24_hour_coverage
						? t("views.clients.show.emergency.yes")
						: t("views.clients.show.emergency.no") }
				/>
				<DefinitionItem
					label={ t("views.common.language.communication_notes") }
					value={ <Presence>{ client.communication_notes }</Presence> }
					fullWidth
				/>
				<DefinitionItem
					label={ t("views.clients.show.overview.allergies") }
					value={ allergies.length > 0 ? allergies.join(", ") : t("views.clients.show.emergency.no_allergies") }
					fullWidth
				/>
				<DefinitionItem
					label={ t("views.clients.show.emergency.takes_medications") }
					value={ takesMedications(client)
						? t("views.clients.show.emergency.yes")
						: t("views.clients.show.emergency.no") }
				/>
			</DefinitionList>
		</FormBand>
	)
}
