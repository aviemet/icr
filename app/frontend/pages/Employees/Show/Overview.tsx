import { EmployeeOverview } from "@/domains/Employees/Overview"

import { type ShowEmployeeProps } from "."

const Overview = ({ employee, can_invite_login, requirement_fulfillments }: ShowEmployeeProps) => {
	return (
		<EmployeeOverview
			employee={ employee }
			canInviteLogin={ can_invite_login }
			requirementFulfillments={ requirement_fulfillments }
		/>
	)
}

export default Overview
