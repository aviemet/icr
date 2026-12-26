import { router } from "@inertiajs/react"
import { MantineProvider } from "@mantine/core"
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react"
import { http, HttpResponse } from "msw"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

import { ClockBoard, ClockBoardProps } from "@/domains/Clock/ClockBoard"
import { OfflinePunch, PunchDelivery } from "@/domains/Clock/offlineQueue"
import { i18n } from "@/lib/i18n"
import { theme } from "@/lib/theme"

import { server } from "../../helpers/mockServer"

let queue: OfflinePunch[] = []

vi.mock("@/domains/Clock/offlineQueue", () => ({
	enqueuePunch: vi.fn((punch: OfflinePunch) => {
		queue = [...queue.filter(item => item.id !== punch.id), punch]
		return Promise.resolve()
	}),
	removePunch: vi.fn((id: string) => {
		queue = queue.filter(item => item.id !== id)
		return Promise.resolve()
	}),
	saveOfflineShifts: vi.fn(() => Promise.resolve()),
	listPunches: vi.fn(() => Promise.resolve([...queue])),
	flushPendingPunches: vi.fn(async (_userId: string, submitter: (punch: OfflinePunch) => Promise<PunchDelivery>) => {
		let synced = 0
		for(const punch of [...queue]) {
			const delivery = await submitter(punch)
			if(delivery.status === "undelivered") return { synced, sessionExpired: delivery.sessionExpired }
			if(delivery.status === "saved") {
				queue = queue.filter(item => item.id !== punch.id)
				synced += 1
			}
		}
		return { synced, sessionExpired: false }
	}),
}))

vi.mock("@inertiajs/react", async importOriginal => ({
	...(await importOriginal<typeof import("@inertiajs/react")>()),
	Head: () => null,
	router: { reload: vi.fn() },
}))

vi.mock("@/features", () => ({
	RecordFormPage: ({ children, actions }: { children?: React.ReactNode, actions?: React.ReactNode }) => (
		<div>{ actions }{ children }</div>
	),
}))

const hoursFromNow = (hours: number) => new Date(Date.now() + hours * 3_600_000).toISOString()

const shift = {
	id: "shift-1",
	starts_at: hoursFromNow(-1),
	ends_at: hoursFromNow(3),
	clock_in_opens_at: hoursFromNow(-1.25),
	service_type_name: "Regular",
	client_names: ["Maria Santos"],
	clock_entry: null,
}

const queuedPunch: OfflinePunch = {
	id: "clock_in:shift-1:1",
	action: "clock_in",
	shiftId: "shift-1",
	timestamp: "2026-11-20T17:01:00.000Z",
	latitude: null,
	longitude: null,
	accuracyMeters: null,
}

const missedVisit = {
	id: "shift-1",
	starts_at: hoursFromNow(-28),
	ends_at: hoursFromNow(-24),
	service_type_name: "Regular",
	employee_name: "Sam Lee",
	client_names: ["Maria Santos"],
}

function renderBoard({ todayShifts = [shift], missedVisits = [] }: Partial<Pick<ClockBoardProps, "todayShifts" | "missedVisits">> = {}) {
	render(
		<MantineProvider theme={ theme }>
			<ClockBoard
				userId="user-1"
				todayShifts={ todayShifts }
				activeEntry={ null }
				flaggedEntries={ [] }
				missedVisits={ missedVisits }
				revisionReasons={ ["Forgot to clock in"] }
				geofenceRadiusMeters={ 150 }
			/>
		</MantineProvider>,
	)
}

function answerWith(resolver: () => Response) {
	server.use(http.post(/\/clock\/entries$/, resolver))
}

function clockIn() {
	fireEvent.click(screen.getByRole("button", { name: i18n.t("views.evv.clock.clock_in") }))
}

describe("ClockBoard punches", () => {
	beforeEach(() => {
		queue = []
		vi.mocked(router.reload).mockClear()
	})

	afterEach(cleanup)

	it("keeps the punch when the session has expired", async () => {
		answerWith(() => HttpResponse.json({ error: "Your session expired." }, { status: 401 }))
		renderBoard()
		clockIn()

		expect(await screen.findByText(i18n.t("views.evv.clock.session_expired_saved"))).toBeInTheDocument()
		expect(queue).toEqual([expect.objectContaining({ action: "clock_in", shiftId: "shift-1" })])
		expect(router.reload).not.toHaveBeenCalled()
	})

	it("keeps the punch when a 200 carries no clock entry", async () => {
		answerWith(() => new HttpResponse(null, { status: 200 }))
		renderBoard()
		clockIn()

		await waitFor(() => expect(queue).toHaveLength(1))
		expect(router.reload).not.toHaveBeenCalled()
	})

	it("drops a punch the clock rules reject and shows why", async () => {
		answerWith(() => HttpResponse.json({ error: "Shift already has a clock entry." }, { status: 422 }))
		renderBoard()
		clockIn()

		expect(await screen.findByText("Shift already has a clock entry.")).toBeInTheDocument()
		expect(queue).toEqual([])
	})

	it("keeps an already queued punch through an expired session, then sends it", async () => {
		queue = [queuedPunch]
		answerWith(() => HttpResponse.json({ error: "Your session expired." }, { status: 401 }))
		renderBoard()
		expect(await screen.findByText(i18n.t("views.evv.clock.session_expired_saved"))).toBeInTheDocument()
		expect(queue).toEqual([queuedPunch])

		cleanup()
		let sentSource: unknown = null
		server.use(http.post(/\/clock\/entries$/, async ({ request }) => {
			const body: unknown = await request.json()
			if(typeof body === "object" && body !== null && "source" in body) sentSource = body.source
			return HttpResponse.json({ clock_entry: { id: "entry-1" } }, { status: 201 })
		}))
		renderBoard()
		await waitFor(() => expect(queue).toEqual([]))
		expect(sentSource).toBe("offline_sync")
		expect(router.reload).toHaveBeenCalled()
	})

	it("offers clock-out for a clock-in that is still on this device, and queues it by shift", async () => {
		server.use(
			http.post(/\/clock\/entries$/, () => HttpResponse.error()),
			http.patch(/\/clock\/shifts\/shift-1\/clock_out$/, () => HttpResponse.error()),
		)
		renderBoard()
		clockIn()

		fireEvent.click(await screen.findByRole("button", { name: i18n.t("views.evv.clock.clock_out") }))

		await waitFor(() => expect(queue.map(punch => [punch.action, punch.shiftId, punch.userId])).toEqual([
			["clock_in", "shift-1", "user-1"],
			["clock_out", "shift-1", "user-1"],
		]))
		await waitFor(() => expect(screen.queryByRole("button", { name: i18n.t("views.evv.clock.clock_out") })).toBeNull())
		expect(screen.queryByRole("button", { name: i18n.t("views.evv.clock.clock_in") })).toBeNull()
	})

	it("offers times instead of clock-in once a shift has ended", async () => {
		renderBoard({ todayShifts: [{ ...shift, ends_at: hoursFromNow(-0.5) }], missedVisits: [missedVisit] })

		expect(await screen.findByRole("button", { name: i18n.t("views.evv.missed.add_times") })).toBeInTheDocument()
		expect(screen.queryByRole("button", { name: i18n.t("views.evv.clock.clock_in") })).toBeNull()
	})

	it("holds the missed visit back while this device still has its punch", async () => {
		queue = [queuedPunch]
		answerWith(() => HttpResponse.error())
		renderBoard({ missedVisits: [missedVisit] })

		await waitFor(() => expect(screen.queryByRole("button", { name: i18n.t("views.evv.missed.add_times") })).toBeNull())
	})
})
