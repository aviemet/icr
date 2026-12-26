import { router } from "@inertiajs/react"
import { useCallback, useEffect, useRef, useState } from "react"
import { useTranslation } from "react-i18next"

import { postClockPunch } from "./clockApi"
import { enqueuePunch, flushPendingPunches, listPunches, OfflinePunch, removePunch } from "./offlineQueue"
import { waitingPunches } from "./pendingPunches"
import { captureCurrentPosition } from "./useGeolocation"

export interface ClockFeedback {
	tone: "info" | "error"
	message: string
}

export function useClockPunches(userId: string) {
	const { t } = useTranslation()
	const [punches, setPunches] = useState<OfflinePunch[]>([])
	const [feedback, setFeedback] = useState<ClockFeedback | null>(null)
	const [submittingShiftId, setSubmittingShiftId] = useState<string | null>(null)
	const flushing = useRef<Promise<unknown>>(Promise.resolve())

	const refreshPunches = useCallback(async () => {
		const stored = await listPunches(userId).catch(() => [])
		setPunches(stored)
		return stored
	}, [userId])

	const sync = useCallback(async () => {
		try {
			// Flushes run one after another, so two triggers at once send each punch a single time.
			const flush = flushing.current.then(
				() => flushPendingPunches(userId, punch => postClockPunch(punch, "offline_sync")),
			)
			flushing.current = flush.catch(() => undefined)
			const result = await flush
			if(result.sessionExpired) {
				setFeedback({ tone: "error", message: t("views.evv.clock.session_expired_saved") })
			}
			if(result.synced > 0) {
				setFeedback({ tone: "info", message: t("views.evv.clock.synced", { count: result.synced }) })
				router.reload()
			}
		} catch{
			// The punches stay queued. The next flush tries again.
		} finally {
			await refreshPunches()
		}
	}, [refreshPunches, t, userId])

	useEffect(() => {
		const handleOnline = () => {
			void sync()
		}
		const timer = window.setTimeout(handleOnline, 0)
		window.addEventListener("online", handleOnline)
		return () => {
			window.clearTimeout(timer)
			window.removeEventListener("online", handleOnline)
		}
	}, [sync])

	const keepPunch = async (punch: OfflinePunch, feedbackWhenKept: ClockFeedback) => {
		try {
			await enqueuePunch(punch)
			await refreshPunches()
			setFeedback(feedbackWhenKept)
			return true
		} catch{
			setFeedback({ tone: "error", message: t("views.evv.clock.punch_failed") })
			return false
		}
	}

	/** Resolves true once the punch is on the server or safely stored on this device. */
	const submitPunch = async (action: OfflinePunch["action"], shiftId: string, note?: string): Promise<boolean> => {
		setSubmittingShiftId(shiftId)
		setFeedback(null)

		const geo = await captureCurrentPosition()
		const punch: OfflinePunch = {
			id: `${action}:${shiftId}:${Date.now()}`,
			action,
			shiftId,
			userId,
			timestamp: new Date().toISOString(),
			latitude: geo.status === "ok" ? geo.fix.latitude : null,
			longitude: geo.status === "ok" ? geo.fix.longitude : null,
			accuracyMeters: geo.status === "ok" ? geo.fix.accuracyMeters : null,
			note: note?.trim() || undefined,
		}
		if(geo.status !== "ok") setFeedback({ tone: "info", message: geo.message })

		const savedOffline: ClockFeedback = { tone: "info", message: t("views.evv.clock.saved_offline") }
		try {
			// Earlier punches go first, so this one joins the line behind them.
			if(waitingPunches(punches).length > 0) {
				const kept = await keepPunch(punch, savedOffline)
				if(kept) await sync()
				return kept
			}

			const response = await postClockPunch(punch, "gps")
			if(response.status === "saved") {
				router.reload()
				return true
			}
			if(response.status === "rejected") {
				setFeedback({ tone: "error", message: response.error })
				return false
			}
			return await keepPunch(punch, response.sessionExpired
				? { tone: "error", message: t("views.evv.clock.session_expired_saved") }
				: savedOffline)
		} catch{
			return await keepPunch(punch, savedOffline)
		} finally {
			setSubmittingShiftId(null)
		}
	}

	const dismissPunch = async (punchId: string) => {
		await removePunch(punchId)
		await refreshPunches()
	}

	return { punches, feedback, setFeedback, submittingShiftId, submitPunch, dismissPunch }
}
