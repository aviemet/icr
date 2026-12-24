import { router } from "@inertiajs/react"
import { MantineProvider } from "@mantine/core"
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react"
import { http, HttpResponse } from "msw"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

import { ClockBoard } from "@/domains/Clock/ClockBoard"
import { OfflinePunch } from "@/domains/Clock/offlineQueue"
import { i18n } from "@/lib/i18n"
import { theme } from "@/lib/theme"

import { server } from "../../helpers/mockServer"

let queue: OfflinePunch[] = []

vi.mock("@/domains/Clock/offlineQueue", () => ({
	enqueuePunch: vi.fn((punch: OfflinePunch) => {
		queue.push(punch)
		return Promise.resolve()
	}),
	listPendingPunches: vi.fn(() => Promise.resolve([...queue])),
	flushPendingPunches: vi.fn(async (submitter: (punch: OfflinePunch) => Promise<boolean>) => {
		const pending = [...queue]
		for(const punch of pending) {
			if(await submitter(punch)) queue = queue.filter(item => item.id !== punch.id)
		}
		return { synced: pending.length - queue.length, remaining: queue.length }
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

const shift = {
	id: "shift-1",
	starts_at: "2026-11-20T17:00:00.000Z",
	ends_at: "2026-11-20T21:00:00.000Z",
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

function renderBoard() {
	render(
		<MantineProvider theme={ theme }>
			<ClockBoard todayShifts={ [shift] } activeEntry={ null } flaggedEntries={ [] } geofenceRadiusMeters={ 150 } />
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
		answerWith(() => HttpResponse.json({ clock_entry: { id: "entry-1" } }, { status: 201 }))
		renderBoard()
		await waitFor(() => expect(queue).toEqual([]))
		expect(router.reload).toHaveBeenCalled()
	})
})
