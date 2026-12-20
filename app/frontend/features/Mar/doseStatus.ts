import { type MantineColor } from "@mantine/core"

export type DoseStatus = Schema.MarDose["status"]

export const DOSE_STATUSES: DoseStatus[] = ["pending", "given", "refused", "held", "not_available", "client_away", "missed"]

export const DOSE_STATUS_COLORS: Record<DoseStatus, MantineColor> = {
	pending: "gray",
	given: "green",
	refused: "orange",
	held: "yellow",
	not_available: "grape",
	client_away: "blue",
	missed: "red",
}

export const DOSE_STATUS_CODES: Record<DoseStatus, string> = {
	pending: "",
	given: "G",
	refused: "R",
	held: "H",
	not_available: "NA",
	client_away: "A",
	missed: "M",
}

export const isDoseOverdue = (dose: Pick<Schema.MarDose, "status" | "window_ends_at">, now: Date) => {
	return dose.status === "pending" && new Date(dose.window_ends_at).getTime() < now.getTime()
}

export const isDoseOpen = (dose: Pick<Schema.MarDose, "status" | "window_starts_at" | "window_ends_at">, now: Date) => {
	const time = now.getTime()
	return dose.status === "pending" &&
		new Date(dose.window_starts_at).getTime() <= time &&
		new Date(dose.window_ends_at).getTime() >= time
}
