import { ApplicantOverview } from "@/domains/Applicants/Show/ApplicantOverview"

import { type ShowApplicantProps } from "."

const Overview = ({
	employee,
	requirement_fulfillments,
}: ShowApplicantProps) => {
	return (
		<ApplicantOverview
			employee={ employee }
			requirementFulfillments={ requirement_fulfillments }
		/>
	)
}

export default Overview
