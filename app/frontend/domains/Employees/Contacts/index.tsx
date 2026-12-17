import { Stack } from "@/components"
import { EmergencyContactsPanel } from "@/domains/Employees/EmergencyContacts/EmergencyContactsPanel"
import {
	AddressPanel,
	EmailPanel,
	PhonePanel,
	type PersonContactTarget,
} from "@/features/PersonContact"
import { Routes } from "@/lib"

interface EmployeeContactsProps {
	employee: Schema.EmployeesShow
}

function personContactTarget(employee: Schema.EmployeesShow): PersonContactTarget {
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
			<EmergencyContactsPanel
				employeeSlug={ employee.slug }
				emergencyContacts={ employee.emergency_contacts }
			/>
		</Stack>
	)
}
