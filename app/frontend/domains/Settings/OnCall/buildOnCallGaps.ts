import { ensureDate } from "@/lib/dates"

export interface OnCallGap {
	id: string
	startsAt: Date
	endsAt: Date
}

export function buildOnCallGaps(periods: Schema.OnCallPeriod[]): OnCallGap[] {
	const sorted = [...periods].sort((first, second) => ensureDate(first.starts_at).getTime() - ensureDate(second.starts_at).getTime())
	const gaps: OnCallGap[] = []
	let coveredUntil: Date | null = null

	for(const period of sorted) {
		const startsAt = ensureDate(period.starts_at)
		const endsAt = ensureDate(period.ends_at)

		if(coveredUntil && startsAt.getTime() > coveredUntil.getTime()) {
			gaps.push({ id: `gap:${coveredUntil.toISOString()}`, startsAt: coveredUntil, endsAt: startsAt })
		}

		if(!coveredUntil || endsAt.getTime() > coveredUntil.getTime()) coveredUntil = endsAt
	}

	return gaps
}
