import { Box } from "@/components"
import { PendingTerminationsList } from "@/domains/Employees/PendingTermination"
import { CountsPanel, type OversightCountsSummary } from "@/domains/Mar/Oversight/CountsPanel"
import { OnCallBanner } from "@/domains/OnCall/OnCallBanner"
import * as boardPrimitives from "@/features/RecordShow/BoardPrimitives.css"

import { ActivityPanel } from "./ActivityPanel"
import * as classes from "./Board.css"
import { Chrome } from "./Chrome"
import { ClientsPanel } from "./ClientsPanel"
import { MySchedulePanel } from "./MySchedulePanel"
import { StaffingPanel } from "./StaffingPanel"
import { TeamPanel } from "./TeamPanel"
import { TimePanel } from "./TimePanel"

interface DashboardBoardProps {
	dashboard: Schema.DashboardStats
	medications?: OversightCountsSummary | null
}

export function DashboardBoard({ dashboard, medications }: DashboardBoardProps) {
	return (
		<Box className={ classes.viewport }>
			<Box className={ boardPrimitives.board }>
				<Chrome />

				{ dashboard.on_call && <OnCallBanner current={ dashboard.on_call } label={ dashboard.on_call.label } /> }

				<Box className={ classes.row }>
					<ClientsPanel dashboard={ dashboard } />
					<TeamPanel dashboard={ dashboard } />
					<TimePanel dashboard={ dashboard } />
				</Box>

				{ medications && <CountsPanel medications={ medications } /> }

				{ dashboard.pending_terminations.length > 0 && (
					<PendingTerminationsList pendingTerminations={ dashboard.pending_terminations } />
				) }

				<Box className={ classes.row }>
					<StaffingPanel dashboard={ dashboard } />
					<MySchedulePanel dashboard={ dashboard } />
					<ActivityPanel dashboard={ dashboard } />
				</Box>
			</Box>
		</Box>
	)
}
