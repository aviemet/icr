import { router } from "@inertiajs/react"
import { MantineProvider } from "@mantine/core"
import { cleanup, fireEvent, render, screen } from "@testing-library/react"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

import { ClockEntryRecord } from "@/domains/Clock/clockApi"
import { EvvReviewCard } from "@/domains/Clock/EvvReviewCard"
import { i18n } from "@/lib/i18n"
import { theme } from "@/lib/theme"

vi.mock("@inertiajs/react", async importOriginal => ({
	...(await importOriginal<typeof import("@inertiajs/react")>()),
	router: { patch: vi.fn() },
}))

const entry: ClockEntryRecord = {
	id: "entry-1",
	shift_id: "shift-1",
	employee_id: "employee-1",
	status: "needs_review",
	clocked_in_at: "2026-11-20T17:00:42.000Z",
	clock_in_recorded_at: "2026-11-20T17:00:42.000Z",
	clock_in_lat: null,
	clock_in_lng: null,
	clock_in_accuracy_m: null,
	clock_in_distance_m: null,
	clock_in_source: "gps",
	clock_in_geofence_status: "in_range",
	clocked_out_at: "2026-11-20T22:00:00.000Z",
	clock_out_recorded_at: "2026-11-20T22:00:00.000Z",
	clock_out_lat: null,
	clock_out_lng: null,
	clock_out_accuracy_m: null,
	clock_out_distance_m: null,
	clock_out_source: "gps",
	clock_out_geofence_status: "in_range",
	variance_minutes: 60,
	review_reasons: ["end_variance"],
	employee_note: null,
	revision_reason_code: null,
	reconciled_starts_at: null,
	reconciled_ends_at: null,
	verified_at: null,
	effective_starts_at: "2026-11-20T17:00:42.000Z",
	effective_ends_at: "2026-11-20T22:00:00.000Z",
	employee_name: "Sam Lee",
	scheduled_starts_at: "2026-11-20T17:00:00.000Z",
	scheduled_ends_at: "2026-11-20T21:00:00.000Z",
	client_names: ["Maria Santos"],
}

function renderCard(overrides: Partial<ClockEntryRecord> = {}) {
	render(
		<MantineProvider theme={ theme }>
			<EvvReviewCard entry={ { ...entry, ...overrides } } revisionReasons={ ["Forgot to clock out"] } />
		</MantineProvider>,
	)
}

const button = (key: string) => screen.queryByRole("button", { name: i18n.t(`views.evv.review.${key}`) })
const click = (key: string) => fireEvent.click(screen.getByRole("button", { name: i18n.t(`views.evv.review.${key}`) }))

describe("EvvReviewCard", () => {
	beforeEach(() => vi.mocked(router.patch).mockClear())
	afterEach(cleanup)

	it("approves the recorded times without sending any", () => {
		renderCard()
		click("approve")

		expect(vi.mocked(router.patch).mock.calls[0][1]).toEqual({ verify: true })
	})

	it("sends only the edited time, as an absolute instant", () => {
		renderCard({ revision_reason_code: "Forgot to clock out" })
		click("adjust")
		expect(button("save_adjustment")).toBeDisabled()

		fireEvent.change(screen.getByLabelText(i18n.t("views.evv.review.reconciled_end")), { target: { value: "2026-11-20T13:30" } })
		click("save_adjustment")

		expect(vi.mocked(router.patch).mock.calls[0][1]).toEqual({
			reconciled_ends_at: new Date("2026-11-20T13:30").toISOString(),
			revision_reason_code: "Forgot to clock out",
			verify: true,
		})
	})

	it("requires a reason before an adjustment can be saved", () => {
		renderCard()
		click("adjust")
		fireEvent.change(screen.getByLabelText(i18n.t("views.evv.review.reconciled_end")), { target: { value: "2026-11-20T13:30" } })

		expect(button("save_adjustment")).toBeDisabled()
	})

	it("offers approval only for finished entries", () => {
		renderCard({ status: "clocked_in", clocked_out_at: null, effective_ends_at: null })

		expect(button("approve")).toBeNull()
		expect(button("adjust")).toBeInTheDocument()
	})
})
