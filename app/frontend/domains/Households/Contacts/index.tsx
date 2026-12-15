import { Stack } from "@/components"
import {
	AddressPanel,
	EmailPanel,
	PhonePanel,
	type PersonContactTarget,
} from "@/features/PersonContact"
import { Routes } from "@/lib"

interface HouseholdContactsProps {
	household: Schema.HouseholdsShow
}

function householdContactTarget(household: Schema.HouseholdsShow): PersonContactTarget {
	const contact = household.contact

	return {
		root: "household",
		updatePath: Routes.household(household.slug),
		contactId: contact?.id,
		phones: contact?.phones ?? [],
		emails: contact?.emails ?? [],
		addresses: contact?.addresses ?? [],
	}
}

export function HouseholdContacts({ household }: HouseholdContactsProps) {
	const target = householdContactTarget(household)

	return (
		<Stack gap="lg">
			<PhonePanel target={ target } />
			<EmailPanel target={ target } />
			<AddressPanel target={ target } />
		</Stack>
	)
}
