export type ScheduleScope =
	| { kind: "all" }
	| { kind: "client", clientId: string, slug: string }

export const ALL_SCOPE_VALUE = "__all__"

export function resolveScheduleScope(
	slug: string | null | undefined,
	memberships: Schema.HouseholdsClientsPersisted[],
): ScheduleScope {
	const membership = slug ? memberships.find(candidate => candidate.client.slug === slug) : undefined
	if(!membership) return { kind: "all" }

	return { kind: "client", clientId: membership.client.id, slug: membership.client.slug }
}

export function scopeValue(scope: ScheduleScope): string {
	return scope.kind === "client" ? scope.slug : ALL_SCOPE_VALUE
}

export function isEventInScope(scope: ScheduleScope, eventClients: { id: string }[]): boolean {
	if(scope.kind === "all") return true

	return eventClients.some(eventClient => eventClient.id === scope.clientId)
}
