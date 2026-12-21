import { Stack } from "@/components"
import {
	AddressPanel,
	EmailPanel,
	PhonePanel,
	SupportNetworkPanel,
	type PersonContactTarget,
} from "@/features/PersonContact"
import { Routes } from "@/lib"

interface ClientContactsProps {
	client: Schema.ClientsShow
}

function personContactTarget(client: Schema.ClientsShow): PersonContactTarget {
	const contact = client.person.contact

	return {
		root: "client",
		updatePath: Routes.client(client.slug),
		personId: client.person.id,
		contactId: contact?.id,
		phones: contact?.phones ?? [],
		emails: contact?.emails ?? [],
		addresses: contact?.addresses ?? [],
	}
}

export function ClientContacts({ client }: ClientContactsProps) {
	const target = personContactTarget(client)

	return (
		<Stack gap="lg">
			<PhonePanel target={ target } />
			<EmailPanel target={ target } />
			<AddressPanel target={ target } />
			<SupportNetworkPanel
				supportContacts={ client.support_contacts }
				newPath={ Routes.newClientSupportContact(client.slug) }
				showPath={ id => Routes.clientSupportContact(client.slug, id) }
			/>
		</Stack>
	)
}
