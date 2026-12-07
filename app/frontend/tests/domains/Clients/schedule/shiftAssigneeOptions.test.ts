import { describe, expect, it } from "vitest"

import {
	shiftAssigneeOptions,
	type ShiftAssigneeClient,
	type ShiftAssigneePerson,
} from "@/domains/Clients/schedule/EventForm/shiftAssigneeOptions"

const labels = {
	attendants: "Attendants",
	backups: "Backups",
	facilitator: "Facilitator",
	directors: "Directors",
	naturalSupport: "Natural support",
}

const now = new Date("2026-12-01T12:00:00.000Z")

function person(id: string, name: string): ShiftAssigneePerson {
	return { id, name, person: { name } }
}

function groupNames(client: ShiftAssigneeClient | ShiftAssigneeClient[], directors: ShiftAssigneePerson[] = []) {
	return shiftAssigneeOptions({ client, directors, labels, now }).map(entry => {
		if("items" in entry) {
			return { group: entry.group, names: entry.items.map(item => item.label) }
		}
		return { name: entry.label }
	})
}

describe("shiftAssigneeOptions", () => {
	it("lists attendants, backups, the facilitator, directors, then natural support", () => {
		const client: ShiftAssigneeClient = {
			clients_attendants: [
				{
					role: "attendant",
					starts_at: "2026-11-01T00:00:00.000Z",
					attendant: person("attendant-1", "Ada Attendant"),
				},
				{
					role: "backup",
					starts_at: "2026-11-01T00:00:00.000Z",
					attendant: person("backup-1", "Bea Backup"),
				},
				{
					role: "attendant",
					starts_at: "2026-12-15T00:00:00.000Z",
					attendant: person("future-1", "Future Attendant"),
				},
			],
			current_manager: person("facilitator-1", "Fran Facilitator"),
			support_contacts: [{ id: "support-1", name: "Nora Neighbor" }],
		}

		expect(groupNames(client, [person("director-1", "Dee Director")])).toEqual([
			{ group: "Attendants", names: ["Ada Attendant"] },
			{ group: "Backups", names: ["Bea Backup"] },
			{ group: "Facilitator", names: ["Fran Facilitator"] },
			{ group: "Directors", names: ["Dee Director"] },
			{ group: "Natural support", names: ["Nora Neighbor"] },
		])
	})

	it("keeps a director who is already the attendant in the earlier group", () => {
		const director = person("director-1", "Dee Director")
		const client: ShiftAssigneeClient = {
			clients_attendants: [
				{
					role: "attendant",
					starts_at: "2026-11-01T00:00:00.000Z",
					attendant: director,
				},
			],
		}

		expect(groupNames(client, [director])).toEqual([
			{ group: "Attendants", names: ["Dee Director"] },
		])
	})

	it("omits empty groups", () => {
		expect(groupNames({})).toEqual([])
	})

	describe("with several clients", () => {
		const sharedAttendant = person("attendant-1", "Ada Attendant")
		const firstClient: ShiftAssigneeClient = {
			clients_attendants: [
				{ role: "attendant", starts_at: "2026-11-01T00:00:00.000Z", attendant: sharedAttendant },
			],
			support_contacts: [{ id: "support-1", name: "Nora Neighbor" }],
		}
		const secondClient: ShiftAssigneeClient = {
			clients_attendants: [
				{ role: "attendant", starts_at: "2026-11-01T00:00:00.000Z", attendant: sharedAttendant },
				{ role: "attendant", starts_at: "2026-11-01T00:00:00.000Z", attendant: person("attendant-2", "Bo Attendant") },
			],
		}

		it("unions attendants once and drops natural support", () => {
			expect(groupNames([firstClient, secondClient])).toEqual([
				{ group: "Attendants", names: ["Ada Attendant", "Bo Attendant"] },
			])
		})

		it("keeps natural support for a single-client array", () => {
			expect(groupNames([firstClient])).toEqual([
				{ group: "Attendants", names: ["Ada Attendant"] },
				{ group: "Natural support", names: ["Nora Neighbor"] },
			])
		})
	})
})
