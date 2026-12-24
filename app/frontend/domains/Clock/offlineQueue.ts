export interface OfflinePunch {
	id: string
	action: "clock_in" | "clock_out"
	shiftId: string
	clockEntryId?: string
	timestamp: string
	latitude: number | null
	longitude: number | null
	accuracyMeters: number | null
	note?: string
}

const DB_NAME = "icr_evv_offline"
const STORE_NAME = "punches"
const DB_VERSION = 1

function openDatabase(): Promise<IDBDatabase> {
	return new Promise((resolve, reject) => {
		const request = indexedDB.open(DB_NAME, DB_VERSION)
		request.onupgradeneeded = () => {
			const database = request.result
			if(!database.objectStoreNames.contains(STORE_NAME)) {
				database.createObjectStore(STORE_NAME, { keyPath: "id" })
			}
		}
		request.onsuccess = () => resolve(request.result)
		request.onerror = () => reject(request.error)
	})
}

export async function enqueuePunch(punch: OfflinePunch): Promise<void> {
	const database = await openDatabase()
	await new Promise<void>((resolve, reject) => {
		const transaction = database.transaction(STORE_NAME, "readwrite")
		transaction.objectStore(STORE_NAME).put(punch)
		transaction.oncomplete = () => resolve()
		transaction.onerror = () => reject(transaction.error)
	})
}

export async function listPendingPunches(): Promise<OfflinePunch[]> {
	const database = await openDatabase()
	return new Promise((resolve, reject) => {
		const transaction = database.transaction(STORE_NAME, "readonly")
		const request = transaction.objectStore(STORE_NAME).getAll()
		request.onsuccess = () => resolve(request.result as OfflinePunch[])
		request.onerror = () => reject(request.error)
	})
}

export async function removePunch(punchId: string): Promise<void> {
	const database = await openDatabase()
	await new Promise<void>((resolve, reject) => {
		const transaction = database.transaction(STORE_NAME, "readwrite")
		transaction.objectStore(STORE_NAME).delete(punchId)
		transaction.oncomplete = () => resolve()
		transaction.onerror = () => reject(transaction.error)
	})
}

export type PunchSubmitter = (punch: OfflinePunch) => Promise<boolean>

export async function flushPendingPunches(submitter: PunchSubmitter): Promise<{ synced: number, remaining: number }> {
	const pending = await listPendingPunches()
	let synced = 0

	for(const punch of pending) {
		try {
			const ok = await submitter(punch)
			if(ok) {
				await removePunch(punch.id)
				synced += 1
			}
		} catch{
			break
		}
	}

	return { synced, remaining: pending.length - synced }
}
