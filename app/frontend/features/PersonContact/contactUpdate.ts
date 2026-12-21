import { type FormDataConvertible } from "@inertiajs/core"
import { router } from "@inertiajs/react"

import { renameObjectWithAttributes } from "@/lib/collections"

export type PersonContactRoot = "client" | "employee" | "household" | "support_contact"
export type ContactCollection = "phones" | "emails" | "addresses"

export type PersonContactTarget = {
	root: PersonContactRoot
	updatePath: string
	personId?: string
	contactId?: string
	phones: Schema.PhonesPersisted[]
	emails: Schema.EmailsPersisted[]
	addresses: Schema.AddressesPersisted[]
}

type ContactAttributes = {
	id?: string
	phones?: FormDataConvertible[]
	emails?: FormDataConvertible[]
	addresses?: FormDataConvertible[]
}

type PersonContactBody = {
	person: {
		id: string
		contact: ContactAttributes
	}
}

export type ContactUpdatePayload = {
	tab: "contacts"
	client?: PersonContactBody
	employee?: PersonContactBody
	support_contact?: PersonContactBody
	household?: {
		contact: ContactAttributes
	}
}

export function contactFieldName(
	root: PersonContactRoot,
	collection: ContactCollection,
	field: string,
) {
	if(root === "household") {
		return `household.contact.${collection}[0].${field}`
	}

	return `${root}.person.contact.${collection}[0].${field}`
}

export function contactUpdateData(
	target: Pick<PersonContactTarget, "root" | "personId" | "contactId">,
	collection: ContactCollection,
	records: FormDataConvertible[],
): ContactUpdatePayload {
	if(target.root === "household") {
		return {
			tab: "contacts",
			household: {
				contact: {
					id: target.contactId,
					[collection]: records,
				},
			},
		}
	}

	const body: PersonContactBody = {
		person: {
			id: target.personId ?? "",
			contact: {
				id: target.contactId,
				[collection]: records,
			},
		},
	}

	if(target.root === "client") {
		return { tab: "contacts", client: body }
	}

	if(target.root === "support_contact") {
		return { tab: "contacts", support_contact: body }
	}

	return { tab: "contacts", employee: body }
}

export function destroyContactRecord(
	target: PersonContactTarget,
	collection: ContactCollection,
	recordId: string,
) {
	router.put(
		target.updatePath,
		renameObjectWithAttributes(contactUpdateData(target, collection, [{ id: recordId, _destroy: true }])),
	)
}
