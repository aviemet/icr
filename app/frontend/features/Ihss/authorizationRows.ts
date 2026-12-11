import { budgetForClient, type IhssMonthBudget, type IhssMonthUsage } from "./monthUsage"

export interface IhssAuthorizationRow {
	clientId: string
	clientName: string
	authorized: number
	used: number
	remaining: number
	periodUsed?: number
	unmet?: number
}

export function clientNamesFromShifts(
	shifts: ReadonlyArray<{ client_id?: string | null, client_name?: string | null }>,
): Record<string, string> {
	const names: Record<string, string> = {}

	for(const shift of shifts) {
		const clientId = shift.client_id
		if(!clientId || names[clientId]) continue
		const name = shift.client_name?.trim()
		if(name) names[clientId] = name
	}

	return names
}

export function rowFromBudget(
	clientId: string,
	clientName: string,
	budget: IhssMonthBudget,
	periodUsed?: number,
): IhssAuthorizationRow {
	return {
		clientId,
		clientName,
		authorized: budget.authorized ?? 0,
		used: budget.used,
		remaining: budget.remaining,
		periodUsed,
		unmet: budget.unmet,
	}
}

export function authorizationRowsFromUsage(
	monthUsage: IhssMonthUsage | undefined,
	clientNames: Record<string, string>,
	options?: {
		periodUsedByClient?: Record<string, number>
		monthKey?: string
		clientIds?: string[]
	},
): IhssAuthorizationRow[] {
	const clientIds = options?.clientIds ?? Object.keys(monthUsage ?? {})

	return clientIds.flatMap(clientId => {
		const budget = budgetForClient(monthUsage, clientId, options?.monthKey)
		if(!budget) return []

		const clientName = clientNames[clientId]?.trim()
		return [rowFromBudget(
			clientId,
			clientName && clientName.length > 0 ? clientName : "-",
			budget,
			options?.periodUsedByClient?.[clientId],
		)]
	})
}
