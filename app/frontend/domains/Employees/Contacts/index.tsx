import { Stack } from "@/components"
import { type EmployeeShowRecord } from "@/domains/Employees/employeeShowRecord"
import {
	AddressPanel,
	EmailPanel,
	PhonePanel,
	SupportNetworkPanel,
	type PersonContactTarget,
} from "@/features/PersonContact"
import { Routes } from "@/lib"

const RELATIONSHIP_VALUES = ["emergency", "family", "other"] as const

interface EmployeeContactsProps {
	employee: EmployeeShowRecord
}

function personContactTarget(employee: EmployeeShowRecord): PersonContactTarget {
	const contact = employee.person.contact

	return {
		root: "employee",
		updatePath: Routes.employee(employee.slug),
		personId: employee.person.id,
		contactId: contact?.id,
		phones: contact?.phones ?? [],
		emails: contact?.emails ?? [],
		addresses: contact?.addresses ?? [],
	}
}

export function EmployeeContacts({ employee }: EmployeeContactsProps) {
	const target = personContactTarget(employee)

	return (
		<Stack gap="lg">
			<PhonePanel target={ target } />
			<EmailPanel target={ target } />
			<AddressPanel target={ target } />
			<SupportNetworkPanel
				supportContacts={ employee.support_contacts }
				relationshipValues={ RELATIONSHIP_VALUES }
				createPath={ Routes.employeeSupportContacts(employee.slug) }
				contactPath={ id => Routes.employeeSupportContact(employee.slug, id) }
			/>
		</Stack>
	)
}
