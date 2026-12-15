import { useTranslation } from "react-i18next"

import { Box, Link, Stack, Text, Title } from "@/components"
import { FormBand, FormBandStack } from "@/features"
import { Routes } from "@/lib"

import { RequestsTable } from "./RequestsTable"

export interface TimeOffPendingBoardProps {
	teamRequests: Schema.TimeOffRequestsIndex[]
	canApprove: boolean
}

export function TimeOffPendingBoard({
	teamRequests,
	canApprove,
}: TimeOffPendingBoardProps) {
	const { t } = useTranslation()

	return (
		<Stack gap="lg">
			<Box>
				<Link href={ Routes.timeOffRequests() }>{ t("views.time_off.index.back_home") }</Link>
				<Title order={ 2 } mt="sm">{ t("views.time_off.index.team_panel_title") }</Title>
				<Text size="sm" c="dimmed" mt={ 4 }>
					{ t("views.time_off.index.team_view_all_hint") }
				</Text>
			</Box>

			<FormBandStack>
				<FormBand title={ t("views.time_off.index.team_panel_title") }>
					<RequestsTable
						requests={ teamRequests }
						emptyLabel={ t("views.time_off.index.empty_team_requests") }
						showEmployee
						canApprove={ canApprove }
					/>
				</FormBand>
			</FormBandStack>
		</Stack>
	)
}
