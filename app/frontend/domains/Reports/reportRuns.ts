import { type MantineColor } from "@mantine/core"

export const REPORT_RUN_STATUS_COLORS: Record<string, MantineColor> = {
	pending: "gray",
	processing: "blue",
	complete: "green",
	failed: "red",
}

const ACTIVE_REPORT_RUN_STATUSES = new Set(["pending", "processing"])

export const REPORT_RUN_POLL_INTERVAL = 3000

export function hasActiveReportRun(runs: Pick<Schema.ReportRequestsIndex, "status">[]) {
	return runs.some(run => ACTIVE_REPORT_RUN_STATUSES.has(run.status))
}
