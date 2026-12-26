import { Box } from "@/components"
import { ClockEntryRecord, MissedVisitRecord } from "@/domains/Clock/clockApi"
import { EvvReviewQueue } from "@/domains/Clock/EvvReviewQueue"
import { withLayout } from "@/lib"

export interface EvvReviewPageProps {
	entries: ClockEntryRecord[]
	missed_visits: MissedVisitRecord[]
	revision_reasons: string[]
}

const EvvReviewPage = ({ entries, missed_visits, revision_reasons }: EvvReviewPageProps) => {
	return (
		<Box>
			<EvvReviewQueue entries={ entries } missedVisits={ missed_visits } revisionReasons={ revision_reasons } />
		</Box>
	)
}

export default withLayout(EvvReviewPage, "app")
