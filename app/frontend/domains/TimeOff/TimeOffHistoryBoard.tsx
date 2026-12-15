import { useTranslation } from "react-i18next"

import { Box, Link, Stack, Text, Title } from "@/components"
import { FormBand, FormBandStack } from "@/features"
import { Routes } from "@/lib"

import { RequestsTable } from "./RequestsTable"

export interface TimeOffHistoryBoardProps {
	requests: Schema.TimeOffRequestsIndex[]
	currentEmployeeId?: string
}

export function TimeOffHistoryBoard({
	requests,
	currentEmployeeId,
}: TimeOffHistoryBoardProps) {
	const { t } = useTranslation()

	return (
		<Stack gap="lg">
			<Box>
				<Link href={ Routes.timeOffRequests() }>{ t("views.time_off.index.back_home") }</Link>
				<Title order={ 2 } mt="sm">{ t("views.time_off.index.history_title") }</Title>
				<Text size="sm" c="dimmed" mt={ 4 }>
					{ t("views.time_off.index.view_history") }
				</Text>
			</Box>

			<FormBandStack>
				<FormBand title={ t("views.time_off.index.history_title") }>
					<RequestsTable
						requests={ requests }
						emptyLabel={ t("views.time_off.index.empty_history") }
						showEmployee
						currentEmployeeId={ currentEmployeeId }
					/>
				</FormBand>
			</FormBandStack>
		</Stack>
	)
}
