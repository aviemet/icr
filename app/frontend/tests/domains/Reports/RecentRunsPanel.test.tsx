import { MantineProvider } from "@mantine/core"
import { cleanup, render, screen } from "@testing-library/react"
import dayjs from "dayjs"
import relativeTime from "dayjs/plugin/relativeTime"
import { beforeEach, describe, expect, it, vi } from "vitest"

import { RecentRunsPanel } from "@/domains/Reports"
import { theme } from "@/lib/theme"

dayjs.extend(relativeTime)

const poll = vi.hoisted(() => ({
	start: vi.fn(),
	stop: vi.fn(),
	usePoll: vi.fn(),
}))

vi.mock("@inertiajs/react", async importOriginal => ({
	...await importOriginal<typeof import("@inertiajs/react")>(),
	usePoll: poll.usePoll,
}))

function buildRun(overrides: Partial<Schema.ReportRequestsIndex>): Schema.ReportRequestsIndex {
	return {
		id: "run-1",
		created_at: new Date("2026-12-01T10:00:00"),
		filters_summary: [],
		name: "Payroll Hours Summary",
		output_format: "xlsx",
		params: {},
		phi: false,
		report_slug: "payroll-hours-summary",
		status: "complete",
		updated_at: new Date("2026-12-01T10:00:00"),
		...overrides,
	}
}

function renderPanel(runs: Schema.ReportRequestsIndex[]) {
	return render(
		<MantineProvider theme={ theme } defaultColorScheme="light">
			<RecentRunsPanel runs={ runs } title="My Recent Runs" />
		</MantineProvider>,
	)
}

describe("RecentRunsPanel", () => {
	beforeEach(() => {
		cleanup()
		poll.start.mockReset()
		poll.stop.mockReset()
		poll.usePoll.mockReset()
		poll.usePoll.mockReturnValue({ start: poll.start, stop: poll.stop, polling: false })
		Object.defineProperty(window, "matchMedia", {
			writable: true,
			value: () => ({
				matches: false,
				media: "",
				onchange: null,
				addListener: () => {},
				removeListener: () => {},
				addEventListener: () => {},
				removeEventListener: () => {},
				dispatchEvent: () => false,
			}),
		})
	})

	it("offers Download only for complete runs", () => {
		renderPanel([
			buildRun({ id: "ready", status: "complete", download_path: "/report_requests/ready/download" }),
			buildRun({ id: "broken", status: "failed", error_message: "Pay period is not a known pay period" }),
		])

		const downloads = screen.getAllByRole("link", { name: /Download/ })
		expect(downloads).toHaveLength(1)
		expect(downloads[0]).toHaveAttribute("href", "/report_requests/ready/download")
	})

	it("polls only while a run is queued or running", () => {
		const { rerender } = renderPanel([buildRun({ status: "pending" })])

		expect(poll.usePoll).toHaveBeenCalledWith(expect.any(Number), { only: ["recent_runs"] }, { autoStart: false })
		expect(poll.start).toHaveBeenCalled()

		poll.start.mockReset()
		rerender(
			<MantineProvider theme={ theme } defaultColorScheme="light">
				<RecentRunsPanel
					runs={ [buildRun({ status: "complete", download_path: "/report_requests/run-1/download" })] }
					title="My Recent Runs"
				/>
			</MantineProvider>,
		)

		expect(poll.stop).toHaveBeenCalled()
		expect(poll.start).not.toHaveBeenCalled()
	})
})
