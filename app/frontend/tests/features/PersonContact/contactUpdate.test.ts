import { router } from "@inertiajs/react"
import { describe, expect, it, vi } from "vitest"

import {
	contactUpdateData,
	destroyContactRecord,
	type PersonContactTarget,
} from "@/features/PersonContact"
import { renameObjectWithAttributes } from "@/lib/collections"

vi.mock("@inertiajs/react", () => ({
	router: {
		put: vi.fn(),
	},
}))

function employeeTarget(): PersonContactTarget {
	return {
		root: "employee",
		updatePath: "/employees/ada",
		personId: "person-1",
		contactId: "contact-1",
		phones: [],
		emails: [],
		addresses: [],
	}
}

describe("contactUpdateData", () => {
	it("builds an employee phone payload and a destroy payload for that id only", () => {
		const target = employeeTarget()

		expect(contactUpdateData(target, "phones", [{ id: "phone-1", number: "555-0100" }])).toEqual({
			tab: "contacts",
			employee: {
				person: {
					id: "person-1",
					contact: {
						id: "contact-1",
						phones: [{ id: "phone-1", number: "555-0100" }],
					},
				},
			},
		})

		destroyContactRecord(target, "phones", "phone-9")

		expect(router.put).toHaveBeenCalledWith(
			"/employees/ada",
			renameObjectWithAttributes(contactUpdateData(target, "phones", [{ id: "phone-9", _destroy: true }])),
		)
	})

	it("builds a household contact payload without a person wrapper", () => {
		expect(contactUpdateData({
			root: "household",
			contactId: "contact-3",
		}, "phones", [{ id: "phone-2", number: "555-0101" }])).toEqual({
			tab: "contacts",
			household: {
				contact: {
					id: "contact-3",
					phones: [{ id: "phone-2", number: "555-0101" }],
				},
			},
		})
	})

	it("uses the client root when the target is a client", () => {
		expect(contactUpdateData({
			root: "client",
			personId: "person-2",
			contactId: "contact-2",
		}, "emails", [{ id: "email-1", email: "ada@example.com" }])).toEqual({
			tab: "contacts",
			client: {
				person: {
					id: "person-2",
					contact: {
						id: "contact-2",
						emails: [{ id: "email-1", email: "ada@example.com" }],
					},
				},
			},
		})
	})

	it("uses the support_contact root when the target is a natural support person", () => {
		expect(contactUpdateData({
			root: "support_contact",
			personId: "person-4",
			contactId: "contact-4",
		}, "addresses", [{ id: "address-1", address: "12 Oak St" }])).toEqual({
			tab: "contacts",
			support_contact: {
				person: {
					id: "person-4",
					contact: {
						id: "contact-4",
						addresses: [{ id: "address-1", address: "12 Oak St" }],
					},
				},
			},
		})
	})
})
