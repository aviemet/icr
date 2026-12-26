export interface OfflinePunch {
	id: string
	action: "clock_in" | "clock_out"
	shiftId: string
	/** Absent on punches queued before the queue was kept per user. */
	userId?: string
	timestamp: string
	latitude: number | null
	longitude: number | null
	accuracyMeters: number | null
	note?: string
	/** The clock rules' final answer. A rejected punch stays listed until it is dismissed. */
	rejection?: string
}

/** What the offline page may know about a shift: times and state, never client names. */
export interface OfflineShift {
	id: string
	userId: string
	startsAt: string
	endsAt: string
	state: "ready" | "clocked_in" | "done"
}

export type PunchDelivery =
	| { status: "saved" }
	| { status: "rejected", error: string }
	| { status: "undelivered", sessionExpired: boolean }

// public/clock-offline.js reads and writes the same database. Keep the names and shapes in step.
const DB_NAME = "icr_evv_offline"
const PUNCH_STORE = "punches"
const SHIFT_STORE = "shifts"
const DB_VERSION = 2

function openDatabase(): Promise<IDBDatabase> {
	return new Promise((resolve, reject) => {
		const request = indexedDB.open(DB_NAME, DB_VERSION)
		request.onupgradeneeded = () => {
			const database = request.result
			for(const name of [PUNCH_STORE, SHIFT_STORE]) {
				if(!database.objectStoreNames.contains(name)) database.createObjectStore(name, { keyPath: "id" })
			}
		}
		request.onsuccess = () => resolve(request.result)
		request.onerror = () => reject(request.error)
	})
}

async function write(storeName: string, change: (store: IDBObjectStore) => void): Promise<void> {
	const database = await openDatabase()
	try {
		await new Promise<void>((resolve, reject) => {
			const transaction = database.transaction(storeName, "readwrite")
			change(transaction.objectStore(storeName))
			transaction.oncomplete = () => resolve()
			transaction.onerror = () => reject(transaction.error)
		})
	} finally {
		database.close()
	}
}

export function enqueuePunch(punch: OfflinePunch): Promise<void> {
	return write(PUNCH_STORE, store => store.put(punch))
}

export function removePunch(punchId: string): Promise<void> {
	return write(PUNCH_STORE, store => store.delete(punchId))
}

export function saveOfflineShifts(shifts: OfflineShift[]): Promise<void> {
	return write(SHIFT_STORE, store => {
		store.clear()
		shifts.forEach(shift => store.put(shift))
	})
}

export async function listPunches(userId: string): Promise<OfflinePunch[]> {
	const database = await openDatabase()
	try {
		const punches = await new Promise<OfflinePunch[]>((resolve, reject) => {
			const request: IDBRequest<OfflinePunch[]> = database
				.transaction(PUNCH_STORE, "readonly")
				.objectStore(PUNCH_STORE)
				.getAll()
			request.onsuccess = () => resolve(request.result)
			request.onerror = () => reject(request.error)
		})
		return punches
			.filter(punch => punch.userId === undefined || punch.userId === userId)
			.sort((a, b) => a.timestamp.localeCompare(b.timestamp))
	} finally {
		database.close()
	}
}

export interface FlushResult {
	synced: number
	sessionExpired: boolean
}

/**
 * Sends waiting punches in the order they happened, so a clock-in always
 * reaches the server before its clock-out. Stops at the first undelivered one.
 */
export async function flushPendingPunches(
	userId: string,
	submitter: (punch: OfflinePunch) => Promise<PunchDelivery>,
): Promise<FlushResult> {
	let synced = 0

	for(const punch of await listPunches(userId)) {
		if(punch.rejection !== undefined) continue

		const delivery = await submitter(punch).catch((): PunchDelivery => ({ status: "undelivered", sessionExpired: false }))
		if(delivery.status === "undelivered") return { synced, sessionExpired: delivery.sessionExpired }
		if(delivery.status === "rejected") {
			await enqueuePunch({ ...punch, rejection: delivery.error })
		} else {
			await removePunch(punch.id)
			synced += 1
		}
	}

	return { synced, sessionExpired: false }
}
