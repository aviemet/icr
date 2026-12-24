import { Box } from "@/components"
import { ClockEntryRecord } from "@/domains/Clock/clockApi"
import { EvvReviewQueue } from "@/domains/Clock/EvvReviewQueue"
import { withLayout } from "@/lib"

export interface EvvReviewPageProps {
	entries: ClockEntryRecord[]
	revision_reasons: string[]
}

const EvvReviewPage = ({ entries, revision_reasons }: EvvReviewPageProps) => {
	return (
		<Box>
			<EvvReviewQueue entries={ entries } revisionReasons={ revision_reasons } />
		</Box>
	)
}

export default withLayout(EvvReviewPage, "app")
