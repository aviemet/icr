import { Box } from "@/components"
import { IneligibleForHireBanner } from "@/domains/Employees/IneligibleForHireBanner"
import { type RequirementFulfillmentsPayload } from "@/domains/Employees/Requirements"
import * as boardPrimitives from "@/features/RecordShow/BoardPrimitives.css"

import { ContactPanel } from "./ContactPanel"
import { DocumentsPanel } from "./DocumentsPanel"
import { InterviewsPanel } from "./InterviewsPanel"
import { NeedsAttentionPanel } from "./NeedsAttentionPanel"

interface ApplicantOverviewProps {
	employee: Schema.EmployeesApplicantShow
	requirementFulfillments?: RequirementFulfillmentsPayload
}

export function ApplicantOverview({
	employee,
	requirementFulfillments,
}: ApplicantOverviewProps) {
	return (
		<Box className={ boardPrimitives.board }>
			<IneligibleForHireBanner
				eligibleForHire={ employee.eligible_for_hire }
				reason={ employee.ineligibility_reason }
			/>

			<Box className={ boardPrimitives.tileRow }>
				<NeedsAttentionPanel
					employee={ employee }
					requirementFulfillments={ requirementFulfillments }
				/>

				<ContactPanel employee={ employee } />

				<DocumentsPanel employee={ employee } />
			</Box>

			<InterviewsPanel employee={ employee } />
		</Box>
	)
}
