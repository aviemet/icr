import { type FormDataConvertible } from "@inertiajs/core"
import { router } from "@inertiajs/react"

import { Routes } from "@/lib"
import { renameObjectWithAttributes } from "@/lib/collections"

export type ContactCollection = "phones" | "emails" | "addresses"

type ContactUpdatePayload = {
	tab: string
	client: {
		person: {
			id: string
			contact: {
				id: string | undefined
				phones?: FormDataConvertible[]
				emails?: FormDataConvertible[]
				addresses?: FormDataConvertible[]
			}
		}
	}
}

export function contactUpdateData(
	client: Schema.ClientsShow,
	collection: ContactCollection,
	records: FormDataConvertible[],
): ContactUpdatePayload {
	return {
		tab: "contacts",
		client: {
			person: {
				id: client.person.id,
				contact: {
					id: client.person.contact?.id,
					[collection]: records,
				},
			},
		},
	}
}

export function destroyContactRecord(
	client: Schema.ClientsShow,
	collection: ContactCollection,
	recordId: string,
) {
	router.put(
		Routes.client(client.slug),
		renameObjectWithAttributes(contactUpdateData(client, collection, [{ id: recordId, _destroy: true }])),
	)
}
