import { useTranslation } from "react-i18next"

import { Avatar, Badge, Link, Section, Stack, Text, Title } from "@/components"
import { DocumentLibrary, RecordShowShell } from "@/features"
import {
	AddressPanel,
	EmailPanel,
	PhonePanel,
	type PersonContactTarget,
} from "@/features/PersonContact"
import { initials, Routes } from "@/lib"
import { useRecordCanUpdate } from "@/lib/hooks"

interface SupportContactShowProps {
	supportContact: Schema.ClientSupportContactsShow
}

function supportContactTarget(supportContact: Schema.ClientSupportContactsShow): PersonContactTarget {
	const contact = supportContact.person.contact

	return {
		root: "support_contact",
		updatePath: Routes.clientSupportContact(supportContact.client.slug, supportContact.id),
		personId: supportContact.person.id,
		contactId: contact?.id,
		phones: contact?.phones ?? [],
		emails: contact?.emails ?? [],
		addresses: contact?.addresses ?? [],
	}
}

export function SupportContactShow({ supportContact }: SupportContactShowProps) {
	const { t } = useTranslation()
	const canUpdate = useRecordCanUpdate()
	const client = supportContact.client
	const clientSlug = client.slug
	const title = supportContact.person.name || supportContact.name
	const relationship = t(`views.common.person_contact.relationships.${supportContact.relationship}`)
	const target = supportContactTarget(supportContact)

	return (
		<RecordShowShell
			title={ title }
			breadcrumbs={ [
				{ title: t("views.clients.index.title"), href: Routes.clients() },
				{ title: client.name, href: `${Routes.client(clientSlug)}?tab=contacts` },
				{ title, href: Routes.clientSupportContact(clientSlug, supportContact.id) },
			] }
			avatar={ (
				<Avatar radius="xl" size={ 44 } color="brand">
					{ initials(title) ?? "?" }
				</Avatar>
			) }
			badge={ supportContact.is_emergency
				? <Badge color="red" variant="light">{ t("views.clients.support_contacts.show.emergency") }</Badge>
				: undefined }
			meta={ (
				<>
					<Text size="sm" c="dimmed" component="span">{ relationship }</Text>
					<Text size="sm" c="dimmed" component="span">
						{ t("views.clients.support_contacts.show.priority", { priority: supportContact.priority }) }
					</Text>
					<Link href={ `${Routes.client(clientSlug)}?tab=contacts` }>{ client.name }</Link>
				</>
			) }
			actions={ canUpdate
				? (
					<Link
						as="button"
						href={ Routes.editClientSupportContact(clientSlug, supportContact.id) }
						buttonProps={ { variant: "light" } }
					>
						{ t("views.clients.support_contacts.show.edit") }
					</Link>
				)
				: undefined }
			tabs={ [
				{
					id: "contact",
					label: t("views.clients.support_contacts.show.tabs.contact"),
					panel: (
						<Stack gap="lg">
							{ supportContact.notes && (
								<Section variant="panel">
									<Title order={ 4 }>{ t("views.clients.support_contacts.show.notes") }</Title>
									<Text size="sm">{ supportContact.notes }</Text>
								</Section>
							) }
							<PhonePanel target={ target } />
							<EmailPanel target={ target } />
							<AddressPanel target={ target } />
						</Stack>
					),
				},
				{
					id: "documents",
					label: t("views.clients.support_contacts.show.tabs.documents"),
					panel: (
						<DocumentLibrary
							documents={ supportContact.documents }
							canUpdate={ canUpdate }
							createUrl={ Routes.clientSupportContactDocuments(clientSlug, supportContact.id) }
							destroyUrl={ id => Routes.clientSupportContactDocument(clientSlug, supportContact.id, id) }
							versionUrl={ id => Routes.versionsClientSupportContactDocument(clientSlug, supportContact.id, id) }
						/>
					),
				},
			] }
		/>
	)
}
