import { Stack } from "@/components"
import { type EmployeeShowRecord } from "@/domains/Employees/employeeShowRecord"

import { HiringDetails } from "./HiringDetails"
import { InterviewList } from "./InterviewList"
import { OfferPanel } from "./OfferPanel"

interface EmployeeHiringProps {
	employee: EmployeeShowRecord
}

export function EmployeeHiring({ employee }: EmployeeHiringProps) {
	return (
		<Stack gap="lg">
			<HiringDetails employee={ employee } />
			<OfferPanel employee={ employee } />
			<InterviewList employee={ employee } />
		</Stack>
	)
}
