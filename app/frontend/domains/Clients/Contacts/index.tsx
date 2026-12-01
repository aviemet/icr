import { Stack } from "@/components"

import { AddressPanel } from "./AddressPanel"
import { EmailPanel } from "./EmailPanel"
import { PhonePanel } from "./PhonePanel"
import { SupportNetworkPanel } from "./SupportNetworkPanel"

interface ClientContactsProps {
	client: Schema.ClientsShow
}

export function ClientContacts({ client }: ClientContactsProps) {
	return (
		<Stack gap="lg">
			<PhonePanel client={ client } />
			<EmailPanel client={ client } />
			<AddressPanel client={ client } />
			<SupportNetworkPanel client={ client } />
		</Stack>
	)
}
