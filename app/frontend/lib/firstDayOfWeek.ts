export type FirstDayOfWeek = 0 | 1

export function resolveFirstDayOfWeek(value: number | undefined): FirstDayOfWeek {
	return value === 1 ? 1 : 0
}
