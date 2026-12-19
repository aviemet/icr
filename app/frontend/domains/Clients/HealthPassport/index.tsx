import { useState } from "react"
import { useTranslation } from "react-i18next"

import { FormBandStack, MatchingTagsPanel } from "@/features"
import { Routes } from "@/lib"
import { useRecordCanUpdate } from "@/lib/hooks"
import { HEALTH_PASSPORT_ADL_ACTIVITIES, HEALTH_PASSPORT_IADL_ACTIVITIES } from "@/types/HealthPassportActivity"

import { AdlPanel } from "./AdlPanel"
import { HealthPassportDerivedFacts } from "./HealthPassportDerivedFacts"
import { SupportNotesPanel } from "./SupportNotesPanel"

type HealthPassportPanelId = "matching_tags" | "adls" | "iadls" | "support_notes"

interface HealthPassportBoardProps {
	client: Schema.ClientsShow
	matchingTagOptions: Schema.MatchingTagsOptions[]
}

export function HealthPassportBoard({ client, matchingTagOptions }: HealthPassportBoardProps) {
	const { t } = useTranslation()
	const canUpdate = useRecordCanUpdate()
	const [editingPanel, setEditingPanel] = useState<HealthPassportPanelId | null>(null)
	const closePanel = () => setEditingPanel(null)
	const panelProps = (id: HealthPassportPanelId) => ({
		canUpdate,
		editing: editingPanel === id,
		onEdit: () => setEditingPanel(id),
		onCancel: closePanel,
	})

	return (
		<FormBandStack>
			<HealthPassportDerivedFacts client={ client } />
			<MatchingTagsPanel
				title={ t("views.clients.show.health_passport.matching_tags") }
				emptyLabel={ t("views.clients.show.health_passport.no_matching_tags") }
				action={ Routes.clientHealthPassport(client.slug) }
				paramKey="health_passport"
				tags={ client.matching_tags }
				options={ matchingTagOptions }
				{ ...panelProps("matching_tags") }
			/>
			<AdlPanel
				client={ client }
				title={ t("views.clients.show.health_passport.adls") }
				activities={ HEALTH_PASSPORT_ADL_ACTIVITIES }
				{ ...panelProps("adls") }
			/>
			<AdlPanel
				client={ client }
				title={ t("views.clients.show.health_passport.iadls") }
				activities={ HEALTH_PASSPORT_IADL_ACTIVITIES }
				{ ...panelProps("iadls") }
			/>
			<SupportNotesPanel client={ client } { ...panelProps("support_notes") } />
		</FormBandStack>
	)
}
