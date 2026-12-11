export const NAMED_RESPONSE_KINDS = ["fire", "flood", "earthquake"] as const

export type NamedResponseKind = typeof NAMED_RESPONSE_KINDS[number]

export interface EmergencyPlanResponseDraft {
	id?: string
	kind: string
	label: string
	description: string
	position: number
	_destroy?: boolean
}

export function yesNoValue(value: boolean | null | undefined): string {
	if(value === true) return "true"
	if(value === false) return "false"
	return ""
}

export function monthOptions() {
	return Array.from({ length: 12 }, (_, index) => {
		const month = index + 1
		return {
			value: String(month),
			label: new Date(2024, index, 1).toLocaleString("en-US", { month: "long" }),
		}
	})
}

export function responseDrafts(
	responses: Schema.ClientEmergencyPlanResponsesPersisted[] | undefined,
): EmergencyPlanResponseDraft[] {
	const existing = responses ?? []
	const named = NAMED_RESPONSE_KINDS.map((kind, index) => {
		const match = existing.find(response => response.kind === kind)
		return {
			id: match?.id,
			kind,
			label: match?.label ?? "",
			description: match?.description ?? "",
			position: match?.position ?? index,
		}
	})
	const others = existing
		.filter(response => response.kind === "other")
		.map((response, index) => ({
			id: response.id,
			kind: "other",
			label: response.label ?? "",
			description: response.description ?? "",
			position: response.position ?? named.length + index,
		}))

	return [...named, ...others]
}

export function contactName(
	client: Schema.ClientsShow,
	contactId: string | null | undefined,
): string | null {
	if(!contactId) return null
	return client.support_contacts.find(contact => contact.id === contactId)?.name ?? null
}

export function physicianName(
	client: Schema.ClientsShow,
	physicianId: string | null | undefined,
): string | null {
	if(!physicianId) return null
	return client.doctors.find(doctor => doctor.id === physicianId)?.name ?? null
}

export function formatAddress(client: Schema.ClientsShow): string | null {
	const contact = client.person?.contact
	const address = contact?.addresses?.find(item => item.id === contact.primary_address_id)
		?? contact?.addresses?.[0]
	if(!address) return null

	return [
		address.address,
		address.address_2,
		address.city,
		address.region,
		address.postal,
	].filter(Boolean).join(", ")
}

export function takesMedications(client: Schema.ClientsShow): boolean {
	const today = new Date()
	today.setHours(0, 0, 0, 0)

	return (client.prescriptions ?? []).some(prescription => {
		if(!prescription.starts_at) return false
		const starts = new Date(prescription.starts_at)
		const ends = prescription.ends_at ? new Date(prescription.ends_at) : null
		return starts <= today && (ends === null || ends >= today)
	})
}
