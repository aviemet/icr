import { type HealthPassportActivity } from "@/types/HealthPassportActivity"

export interface HealthPassportAdlDraft {
	id?: string
	activity: HealthPassportActivity
	assistance_level: string
	equipment: string
	notes: string
}

export function adlEntryDrafts(
	entries: Schema.ClientHealthPassportAdlsPersisted[] | undefined,
	activities: readonly HealthPassportActivity[],
): HealthPassportAdlDraft[] {
	const byActivity = new Map((entries ?? []).map(entry => [entry.activity, entry]))

	return activities.map((activity) => {
		const entry = byActivity.get(activity)
		return {
			id: entry?.id,
			activity,
			assistance_level: entry?.assistance_level ?? "",
			equipment: entry?.equipment ?? "",
			notes: entry?.notes ?? "",
		}
	})
}

export function adlEntriesFor(
	entries: Schema.ClientHealthPassportAdlsPersisted[] | undefined,
	activities: readonly HealthPassportActivity[],
): Schema.ClientHealthPassportAdlsPersisted[] {
	const byActivity = new Map((entries ?? []).map(entry => [entry.activity, entry]))

	return activities.flatMap((activity) => {
		const entry = byActivity.get(activity)
		return entry ? [entry] : []
	})
}

export function dateValue(value: Date | string | null | undefined): string {
	if(!value) return ""
	if(typeof value === "string") return value.slice(0, 10)
	return value.toISOString().slice(0, 10)
}
