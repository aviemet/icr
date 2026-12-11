import { useTranslation } from "react-i18next"

import { Group, Stack } from "@/components"
import { DownloadIcon } from "@/components/Icons"
import { BoardActionGrid, BoardActionTile, ShowEditToggle } from "@/features"
import { Routes } from "@/lib"
import { useRecordCanUpdate } from "@/lib/hooks"

import { EmergencyPlanDerivedFacts } from "./EmergencyPlanDerivedFacts"
import { EmergencyPlanForm } from "./EmergencyPlanForm"
import { EmergencyPlanView } from "./EmergencyPlanView"

interface EmergencyPlanBoardProps {
	client: Schema.ClientsShow
}

export function EmergencyPlanBoard({ client }: EmergencyPlanBoardProps) {
	const { t } = useTranslation()
	const canUpdate = useRecordCanUpdate()

	return (
		<Stack gap="lg">
			<BoardActionGrid>
				<BoardActionTile
					href={ Routes.emergencyPlanPdfClient(client.slug) }
					title={ t("views.clients.show.emergency.download_plan") }
					hint={ t("views.clients.show.emergency.download_plan_hint") }
					icon={ <DownloadIcon size={ 14 } /> }
					external
				/>
				<BoardActionTile
					href={ Routes.emergencyPlanCardClient(client.slug) }
					title={ t("views.clients.show.emergency.download_card") }
					hint={ t("views.clients.show.emergency.download_card_hint") }
					icon={ <DownloadIcon size={ 14 } /> }
					external
				/>
			</BoardActionGrid>

			<EmergencyPlanDerivedFacts client={ client } />

			<ShowEditToggle canUpdate={ canUpdate }>
				{ ({ editing, controls }) => (
					<Stack gap="lg">
						{ controls && (
							<Group justify="flex-end">{ controls }</Group>
						) }
						{ editing
							? <EmergencyPlanForm client={ client } />
							: <EmergencyPlanView client={ client } /> }
					</Stack>
				) }
			</ShowEditToggle>
		</Stack>
	)
}
