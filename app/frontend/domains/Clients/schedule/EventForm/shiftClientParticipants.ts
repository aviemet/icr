import { type CalendarEventParticipantAttributes } from "@/queries/calendarEvents"

export function clientParticipants(clientIds: string[]): CalendarEventParticipantAttributes[] {
	return clientIds.map(clientId => ({ participant_type: "Client", participant_id: clientId }))
}

export function clientParticipantIds(participants: unknown): string[] {
	if(!Array.isArray(participants)) return []

	return participants.flatMap((participant) => {
		if(typeof participant !== "object" || participant === null) return []
		if(!("participant_type" in participant) || participant.participant_type !== "Client") return []
		if(!("participant_id" in participant) || typeof participant.participant_id !== "string") return []
		return [participant.participant_id]
	})
}

export function initialShiftClientIds(memberIds: string[], requestedIds: string[] | undefined): string[] {
	const requestedMemberIds = requestedIds?.filter(clientId => memberIds.includes(clientId)) ?? []

	return requestedMemberIds.length > 0 ? requestedMemberIds : memberIds
}
