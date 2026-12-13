import { describe, expect, it } from "vitest"

import { formatSirTitle } from "@/lib/sirTitle"

const vars = {
	client_name: "Jordan Hale",
	first_name: "Jordan",
	last_name: "Hale",
	first_initial: "J",
	last_initial: "H",
	client_uci: "1234567",
	regional_center: "Regional Center of the East Bay",
}

const incidentAt = new Date(2026, 11, 9, 15, 15)
const reportOn = new Date(2026, 11, 10)

describe("formatSirTitle", () => {
	it("fills the default template with client name, incident date, and regional center", () => {
		expect(formatSirTitle(
			"SIR - {client_name} - {incident_date:MMMM D, YYYY} - {regional_center}",
			incidentAt,
			reportOn,
			vars,
		)).toBe("SIR - Jordan Hale - December 9, 2026 - Regional Center of the East Bay")
	})

	it("applies custom date and name tokens from the configured template", () => {
		expect(formatSirTitle(
			"{last_name} SIR {incident_date:YYYY-MM-DD} {incident_time:h:mm A}",
			incidentAt,
			reportOn,
			vars,
		)).toBe("Hale SIR 2026-12-09 3:15 PM")
	})
})
