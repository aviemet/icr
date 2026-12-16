import { ApplicantOverview } from "@/domains/Applicants/Show/ApplicantOverview"

import { type ShowApplicantProps } from "."

const Overview = ({
	employee,
	requirement_fulfillments,
	pipeline_stage_options,
	pipeline_owner_options,
}: ShowApplicantProps) => {
	return (
		<ApplicantOverview
			employee={ employee }
			requirementFulfillments={ requirement_fulfillments }
			pipelineStageOptions={ pipeline_stage_options }
			pipelineOwnerOptions={ pipeline_owner_options }
		/>
	)
}

export default Overview
