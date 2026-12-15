import { useTranslation } from "react-i18next"

import { Box, Link, Section, Title } from "@/components"
import { CalendarIcon } from "@/components/Icons"
import * as board from "@/features/RecordShow/BoardPrimitives.css"
import { Routes } from "@/lib"

import * as layout from "./TimeOffHomeLayout.css"
import { TimeOffRequestsPanel } from "./TimeOffRequestsPanel"

export interface TimeOffHomeBoardProps {
	myRequests: Schema.TimeOffRequestsIndex[]
	teamRequests: Schema.TimeOffRequestsIndex[]
	currentEmployeeId?: string
	canApprove: boolean
	canCreate: boolean
	canRecordLeave: boolean
	showTeamPanel: boolean
}

export function TimeOffHomeBoard({
	myRequests,
	teamRequests,
	currentEmployeeId,
	canApprove,
	canCreate,
	canRecordLeave,
	showTeamPanel,
}: TimeOffHomeBoardProps) {
	const { t } = useTranslation()

	return (
		<Box className={ board.viewport }>
			<Box className={ board.board }>
				<Section variant="panel" className={ board.chrome }>
					<Box className={ board.identity }>
						<Title order={ 2 }>{ t("views.time_off.index.title") }</Title>
						<span className={ board.subtitle }>{ t("views.time_off.index.subtitle") }</span>
					</Box>
					{ canCreate && (
						<Link
							as="button"
							href={ Routes.newTimeOffRequest() }
							buttonProps={ {
								variant: "filled",
								leftSection: <CalendarIcon size={ 16 } />,
							} }
						>
							{ t("views.time_off.index.request_cta") }
						</Link>
					) }
				</Section>

				<Box className={ layout.columns }>
					<TimeOffRequestsPanel
						title={ t("views.time_off.index.my_panel_title") }
						requests={ myRequests }
						emptyLabel={ t("views.time_off.index.empty_my_requests") }
						viewAllHref={ Routes.historyTimeOffRequests() }
						viewAllLabel={ t("views.time_off.index.view_all") }
						canCancelOwn
						currentEmployeeId={ currentEmployeeId }
					/>

					{ showTeamPanel && (
						<TimeOffRequestsPanel
							title={ t("views.time_off.index.team_panel_title") }
							requests={ teamRequests }
							emptyLabel={ t("views.time_off.index.empty_team_requests") }
							viewAllHref={ Routes.pendingTimeOffRequests() }
							viewAllLabel={ t("views.time_off.index.view_all") }
							showEmployee
							canApprove={ canApprove }
							actions={ canRecordLeave
								? (
									<Link href={ Routes.newTimeOffRequest({ record_leave: true }) } size="sm">
										{ t("views.time_off.index.record_cta") }
									</Link>
								)
								: undefined }
						/>
					) }
				</Box>
			</Box>
		</Box>
	)
}
