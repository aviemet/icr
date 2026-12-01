import { HiddenInput } from "@/components/Inputs"

interface NestedContactIdsProps {
	client: Schema.ClientsShow
}

export function NestedContactIds({ client }: NestedContactIdsProps) {
	const contact = client.person.contact

	return (
		<>
			<HiddenInput name="tab" defaultValue="contacts" />
			<HiddenInput name="client.person.id" defaultValue={ client.person.id } />
			{ contact?.id && (
				<HiddenInput name="client.person.contact.id" defaultValue={ contact.id } />
			) }
		</>
	)
}
