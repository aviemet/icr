export interface IhssMonthBudget {
	authorized?: number | null
	used: number
	remaining: number
	unmet?: number
}

export type IhssMonthUsage = Record<string, Record<string, IhssMonthBudget>>

export function currentMonthKey(date: Date = new Date()): string {
	const year = date.getFullYear()
	const month = String(date.getMonth() + 1).padStart(2, "0")
	return `${year}-${month}`
}

export function budgetForClient(
	monthUsage: IhssMonthUsage | undefined,
	clientId: string,
	monthKey?: string,
): IhssMonthBudget | null {
	const months = monthUsage?.[clientId]
	if(!months) return null

	const key = monthKey ?? Object.keys(months).sort().at(-1)
	if(!key) return null

	return months[key] ?? null
}

export function sumRemaining(monthUsage: IhssMonthUsage | undefined, monthKeys: string[]): number {
	if(!monthUsage) return 0

	return Object.values(monthUsage).reduce((total, months) => {
		return total + monthKeys.reduce((sum, key) => {
			const remaining = months[key]?.remaining ?? 0
			return sum + Math.max(remaining, 0)
		}, 0)
	}, 0)
}

export function countOverAuthorized(monthUsage: IhssMonthUsage | undefined, monthKeys: string[]): number {
	if(!monthUsage) return 0

	return Object.values(monthUsage).filter(months =>
		monthKeys.some(key => (months[key]?.unmet ?? 0) > 0 || (
			typeof months[key]?.authorized === "number" &&
			(months[key]?.used ?? 0) > (months[key]?.authorized ?? 0)
		)),
	).length
}
