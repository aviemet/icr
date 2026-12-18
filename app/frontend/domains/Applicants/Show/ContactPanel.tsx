import { useTranslation } from "react-i18next"


import { Link, Text } from "@/components"
import { AddressFormatter, EmailFormatter, PhoneFormatter } from "@/components/Formatters"
import { PhoneIcon } from "@/components/Icons"
import { employeeShowPath } from "@/domains/Employees/employeeRecordPaths"
import { MetricLine, MetricTile, RecordRow } from "@/features"

interface ContactPanelProps {
	employee: Schema.EmployeesApplicantShow
}

function primaryRecord<T extends { id: string }>(records: T[], primaryId?: string) {
	return records.find(record => record.id === primaryId) ?? records[0]
}

export function ContactPanel({ employee }: ContactPanelProps) {
	const { t } = useTranslation()
	const contact = employee.person.contact
	const phones = contact?.phones ?? []
	const emails = contact?.emails ?? []
	const addresses = contact?.addresses ?? []
	const phone = primaryRecord(phones, contact?.primary_phone_id)
	const email = primaryRecord(emails, contact?.primary_email_id)
	const address = primaryRecord(addresses, contact?.primary_address_id)
	const hasAny = Boolean(phone || email || address)
	const hasMore = phones.length > 1 || emails.length > 1 || addresses.length > 1

	return (
		<MetricTile
			title={ t("views.applicants.show.overview.contact") }
			icon={ <PhoneIcon size={ 16 } /> }
		>
			{ phone && (
				<MetricLine
					label={ t("views.common.person_contact.phone") }
					value={ <PhoneFormatter>{ phone.number }</PhoneFormatter> }
				/>
			) }
			{ email && (
				<MetricLine
					label={ t("views.common.person_contact.email") }
					value={ <EmailFormatter>{ email.email }</EmailFormatter> }
				/>
			) }
			{ address && (
				<RecordRow title={ <AddressFormatter address={ address } /> } />
			) }
			{ hasMore && (
				<Link href={ `${employeeShowPath(employee)}?tab=contacts` }>
					{ t("views.applicants.show.overview.view_all_contact_details") }
				</Link>
			) }
			{ !hasAny && (
				<Text size="sm" c="dimmed">{ t("views.applicants.show.overview.empty_contact") }</Text>
			) }
		</MetricTile>
	)
}
