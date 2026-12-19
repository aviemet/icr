import { useTranslation } from "react-i18next"

import { Button, Presence } from "@/components"
import { DownloadIcon } from "@/components/Icons"
import { DefinitionItem, DefinitionList, FormBand } from "@/features"
import { Routes } from "@/lib"
import { languageLabel } from "@/lib/languages"

interface HealthPassportDerivedFactsProps {
	client: Schema.ClientsShow
}

export function HealthPassportDerivedFacts({ client }: HealthPassportDerivedFactsProps) {
	const { t } = useTranslation()
	const allergies = (client.allergies ?? []).filter(allergy => allergy.active).map(allergy => allergy.name)
	const diagnoses = (client.diagnoses ?? []).filter(diagnosis => diagnosis.active).map(diagnosis => diagnosis.name)
	const doctors = (client.doctors ?? []).map(doctor => doctor.name)

	return (
		<FormBand
			title={ t("views.clients.show.health_passport.derived") }
			description={ t("views.clients.show.health_passport.derived_hint") }
			actions={ (
				<Button
					component="a"
					href={ Routes.healthPassportPdfClient(client.slug) }
					variant="light"
					size="xs"
					leftSection={ <DownloadIcon size={ 14 } /> }
				>
					{ t("views.clients.show.health_passport.download") }
				</Button>
			) }
		>
			<DefinitionList>
				<DefinitionItem
					label={ t("views.common.language.preferred") }
					value={ languageLabel(client.preferred_language) }
				/>
				<DefinitionItem
					label={ t("views.clients.show.health_passport.doctors") }
					value={ <Presence>{ doctors.join(", ") }</Presence> }
				/>
				<DefinitionItem
					label={ t("views.common.language.communication_notes") }
					value={ <Presence>{ client.communication_notes }</Presence> }
					fullWidth
				/>
				<DefinitionItem
					label={ t("views.clients.show.overview.allergies") }
					value={ allergies.length > 0 ? allergies.join(", ") : t("views.clients.show.health_passport.no_allergies") }
					fullWidth
				/>
				<DefinitionItem
					label={ t("views.clients.show.health_passport.diagnoses") }
					value={ <Presence>{ diagnoses.join(", ") }</Presence> }
					fullWidth
				/>
			</DefinitionList>
		</FormBand>
	)
}
