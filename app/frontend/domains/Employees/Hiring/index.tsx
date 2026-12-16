import { Stack } from "@/components"
import { type EmployeeShowRecord } from "@/domains/Employees/employeeShowRecord"

import { HiringDetails } from "./HiringDetails"
import { InterviewList } from "./InterviewList"
import { OfferList } from "./OfferList"

interface EmployeeHiringProps {
	employee: EmployeeShowRecord
}

export function EmployeeHiring({ employee }: EmployeeHiringProps) {
	return (
		<Stack gap="lg">
			<HiringDetails employee={ employee } />
			<OfferList employee={ employee } />
			<InterviewList employee={ employee } />
		</Stack>
	)
}
