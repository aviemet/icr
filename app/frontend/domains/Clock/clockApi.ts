import { Routes } from "@/lib"

import { OfflinePunch, PunchDelivery } from "./offlineQueue"

export type GeofenceStatus = "in_range" | "out_of_range" | "low_accuracy" | "no_address" | "unavailable"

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
	clock_in_geofence_status: GeofenceStatus
	clocked_out_at: string | null
	clock_out_recorded_at: string | null
	clock_out_lat: string | null
	clock_out_lng: string | null
	clock_out_accuracy_m: string | null
	clock_out_distance_m: string | null
	clock_out_source: string | null
	clock_out_geofence_status: GeofenceStatus | null
	variance_minutes: number | null
	review_reasons: string[]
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
	clock_in_opens_at: string
	service_type_name: string | null
	client_names: string[]
	clock_entry: ClockEntryRecord | null
}

/** A finished visit nobody clocked. */
export interface MissedVisitRecord {
	id: string
	starts_at: string
	ends_at: string
	service_type_name: string | null
	employee_name: string | null
	client_names: string[]
}

function csrfToken(): string {
	const meta = document.querySelector<HTMLMetaElement>("meta[name='csrf-token']")
	return meta?.content ?? ""
}

/**
 * `undelivered` means the server never confirmed the write, so the caller must
 * keep the punch. `rejected` is a final answer from the clock rules.
 */
export type ClockWriteResult = PunchDelivery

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

export type PunchSource = "gps" | "offline_sync"

/** The caller states the source: a punch sent from the queue is `offline_sync` even though the device is online again. */
export async function postClockPunch(punch: OfflinePunch, source: PunchSource): Promise<ClockWriteResult> {
	const isClockIn = punch.action === "clock_in"
	const url = isClockIn ? Routes.clockEntries() : Routes.clockOutShift(punch.shiftId)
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
			source,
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
