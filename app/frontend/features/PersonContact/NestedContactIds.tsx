import { HiddenInput } from "@/components/Inputs"

import { type PersonContactTarget } from "./contactUpdate"

interface NestedContactIdsProps {
	target: Pick<PersonContactTarget, "root" | "personId" | "contactId">
}

export function NestedContactIds({ target }: NestedContactIdsProps) {
	return (
		<>
			<HiddenInput name="tab" defaultValue="contacts" />
			<HiddenInput name={ `${target.root}.person.id` } defaultValue={ target.personId } />
			{ target.contactId && (
				<HiddenInput name={ `${target.root}.person.contact.id` } defaultValue={ target.contactId } />
			) }
		</>
	)
}
