import { Routes } from "@/lib"
import { i18n } from "@/lib/i18n"

import { OfflinePunch } from "./offlineQueue"

export interface ClockEntryRecord {
	id: string
	shift_id: string
	employee_id: string
	status: "clocked_in" | "completed" | "needs_review" | "verified"
	clocked_in_at: string | null
	clock_in_recorded_at: string | null
	clock_in_lat: string | null
	clock_in_lng: string | null
	clock_in_accuracy_m: string | null
	clock_in_distance_m: string | null
	clock_in_source: string
	clock_in_geofence_status: "in_range" | "out_of_range" | "unavailable"
	clocked_out_at: string | null
	clock_out_recorded_at: string | null
	clock_out_lat: string | null
	clock_out_lng: string | null
	clock_out_accuracy_m: string | null
	clock_out_distance_m: string | null
	clock_out_source: string | null
	clock_out_geofence_status: "in_range" | "out_of_range" | "unavailable" | null
	variance_minutes: number | null
	employee_note: string | null
	revision_reason_code: string | null
	reconciled_starts_at: string | null
	reconciled_ends_at: string | null
	verified_at: string | null
	effective_starts_at: string | null
	effective_ends_at: string | null
	employee_name: string | null
	scheduled_starts_at: string | null
	scheduled_ends_at: string | null
	client_names: string[]
}

export interface ClockShiftRecord {
	id: string
	starts_at: string | null
	ends_at: string | null
	service_type_name: string | null
	client_names: string[]
	clock_entry: ClockEntryRecord | null
}

function csrfToken(): string {
	const meta = document.querySelector<HTMLMetaElement>("meta[name='csrf-token']")
	return meta?.content ?? ""
}

/**
 * `undelivered` means the server never confirmed the write, so the caller must
 * keep the punch. `rejected` is a final answer from the clock rules.
 */
export type ClockWriteResult =
	| { status: "saved" }
	| { status: "rejected", error: string }
	| { status: "undelivered", sessionExpired: boolean }

async function readClockWrite(response: Response): Promise<ClockWriteResult> {
	// An ended session answers 401, or a redirect that fetch follows to a 200 page.
	if(response.status === 401 || response.redirected) {
		return { status: "undelivered", sessionExpired: true }
	}

	const body: unknown = await response.json().catch(() => null)
	if(typeof body === "object" && body !== null) {
		if(response.ok && "clock_entry" in body && body.clock_entry) return { status: "saved" }
		if("error" in body && typeof body.error === "string") return { status: "rejected", error: body.error }
	}

	return { status: "undelivered", sessionExpired: false }
}

export async function postClockPunch(punch: OfflinePunch): Promise<ClockWriteResult> {
	const isClockIn = punch.action === "clock_in"
	const clockOutUrl = punch.clockEntryId ? Routes.clockOutClockEntry(punch.clockEntryId) : null
	const url = isClockIn ? Routes.clockEntries() : clockOutUrl
	if(!url) return { status: "rejected", error: i18n.t("views.evv.clock.punch_failed") }
	const method = isClockIn ? "POST" : "PATCH"

	const response = await fetch(url, {
		method,
		headers: {
			"Content-Type": "application/json",
			"Accept": "application/json",
			"X-CSRF-Token": csrfToken(),
		},
		body: JSON.stringify({
			shift_id: punch.shiftId,
			latitude: punch.latitude,
			longitude: punch.longitude,
			accuracy_m: punch.accuracyMeters,
			timestamp: punch.timestamp,
			source: navigator.onLine ? "gps" : "offline_sync",
			note: punch.note,
		}),
	})

	return readClockWrite(response)
}

export async function saveEmployeeNote(clockEntryId: string, employeeNote: string): Promise<ClockWriteResult> {
	const response = await fetch(Routes.noteClockEntry(clockEntryId), {
		method: "PATCH",
		headers: {
			"Content-Type": "application/json",
			"Accept": "application/json",
			"X-CSRF-Token": csrfToken(),
		},
		body: JSON.stringify({ employee_note: employeeNote }),
	})

	return readClockWrite(response)
}

export function registerClockServiceWorker(): void {
	if(typeof navigator === "undefined" || !("serviceWorker" in navigator)) return

	navigator.serviceWorker.register("/sw.js").catch(() => undefined)
}
