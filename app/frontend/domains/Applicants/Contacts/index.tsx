import { Stack } from "@/components"
import { ReferencesPanel } from "@/domains/Applicants/References/ReferencesPanel"
import {
	AddressPanel,
	EmailPanel,
	PhonePanel,
	type PersonContactTarget,
} from "@/features/PersonContact"
import { Routes } from "@/lib"

interface ApplicantContactsProps {
	employee: Schema.EmployeesApplicantShow
}

function personContactTarget(employee: Schema.EmployeesApplicantShow): PersonContactTarget {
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

export function ApplicantContacts({ employee }: ApplicantContactsProps) {
	const target = personContactTarget(employee)

	return (
		<Stack gap="lg">
			<PhonePanel target={ target } />
			<EmailPanel target={ target } />
			<AddressPanel target={ target } />
			<ReferencesPanel
				employeeSlug={ employee.slug }
				references={ employee.references }
			/>
		</Stack>
	)
}
