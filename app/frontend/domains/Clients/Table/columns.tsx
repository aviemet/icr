import { TextInput } from "@mantine/core"
import { useTranslation } from "react-i18next"

import { Group, Link, Presence, Text, type TableColumn } from "@/components"
import { EditButton, ScheduleButton } from "@/components/Button"
import {
	CurrencyFormatter,
	DateTimeFormatter,
	EmailFormatter,
	SafePhoneFormatter,
} from "@/components/Formatters"
import { Checkbox } from "@/components/Inputs"
import { Routes } from "@/lib"
import { languageLabel } from "@/lib/languages"

type ClientColumnFilters = {
	firstName: string
	lastName: string
	number: string
	uciNumber: string
}

function ColumnTextFilter({
	label,
	value,
	onChange,
}: {
	label: string
	value: string
	onChange: (value: string) => void
}) {
	return (
		<TextInput
			label={ label }
			placeholder={ label }
			value={ value }
			onChange={ event => onChange(event.currentTarget.value) }
		/>
	)
}

function numericValue(value: string | number | null | undefined): number | null {
	if(value === undefined || value === null || value === "") return null

	const numeric = typeof value === "number" ? value : Number(value)
	if(!Number.isFinite(numeric)) return null

	return numeric
}

function renderOptionalDate(value?: Date | string | null) {
	if(!value) return <Presence>{ null }</Presence>

	return <DateTimeFormatter format="dateEnglish">{ value }</DateTimeFormatter>
}

function renderClampedText(value?: string | null) {
	if(!value) return <Presence>{ null }</Presence>

	return <Text size="sm" lineClamp={ 2 }>{ value }</Text>
}

function renderHours(value: string | number | null | undefined) {
	const amount = numericValue(value)
	if(amount === null) return <Presence>{ null }</Presence>

	return <>{ new Intl.NumberFormat("en-US", { maximumFractionDigits: 2 }).format(amount) }</>
}

function renderMoney(value: string | number | null | undefined) {
	const amount = numericValue(value)
	if(amount === null) return <Presence>{ null }</Presence>

	return <CurrencyFormatter>{ amount }</CurrencyFormatter>
}

export function useClientTableColumns({
	serverFiltered,
	canUpdates = {},
	canFilterCaseload = false,
	assignedToMe = {},
	filters,
	setText,
}: {
	serverFiltered: boolean
	canUpdates?: Record<string, boolean>
	canFilterCaseload?: boolean
	assignedToMe?: Record<string, boolean>
	filters: ClientColumnFilters
	setText: (param: string, value: string) => void
}) {
	const { t } = useTranslation()

	const columns: TableColumn<Schema.ClientsIndex>[] = [
		{
			accessor: "people.first_name",
			title: t("views.clients.table.first_name"),
			sortable: true,
			...(serverFiltered
				? {
					filtering: filters.firstName !== "",
					filter: (
						<ColumnTextFilter
							label={ t("views.clients.table.first_name") }
							value={ filters.firstName }
							onChange={ value => setText("first_name", value) }
						/>
					),
				}
				: {}),
			render: (client) => <Link href={ Routes.client(client.slug) }>{ client.person.first_name }</Link>,
		},
		{
			accessor: "middle_name",
			title: t("views.clients.table.middle_name"),
			sortable: false,
			defaultHidden: true,
			render: (client) => <Presence>{ client.person.middle_name }</Presence>,
		},
		{
			accessor: "people.last_name",
			title: t("views.clients.table.last_name"),
			sortable: true,
			...(serverFiltered
				? {
					filtering: filters.lastName !== "",
					filter: (
						<ColumnTextFilter
							label={ t("views.clients.table.last_name") }
							value={ filters.lastName }
							onChange={ value => setText("last_name", value) }
						/>
					),
				}
				: {}),
			render: (client) => <Link href={ Routes.client(client.slug) }>{ client.person.last_name }</Link>,
		},
		{
			accessor: "nick_name",
			title: t("views.clients.table.nickname"),
			sortable: false,
			defaultHidden: true,
			render: (client) => <Presence>{ client.person.nick_name }</Presence>,
		},
		{
			accessor: "number",
			title: t("views.clients.table.number"),
			sortable: true,
			...(serverFiltered
				? {
					filtering: filters.number !== "",
					filter: (
						<ColumnTextFilter
							label={ t("views.clients.table.number") }
							value={ filters.number }
							onChange={ value => setText("number", value) }
						/>
					),
				}
				: {}),
			render: (client) => <Link href={ Routes.client(client.slug) }>{ client.number }</Link>,
		},
		{
			accessor: "status",
			title: t("views.clients.table.status"),
			sortable: false,
			render: (client) => (
				client.status === "active"
					? t("views.common.status.active")
					: t("views.common.status.inactive")
			),
		},
		{
			accessor: "dob",
			title: t("views.clients.table.date_of_birth"),
			sortable: false,
			defaultHidden: true,
			render: (client) => renderOptionalDate(client.person.dob),
		},
		{
			accessor: "uci_number",
			title: t("views.clients.table.uci"),
			sortable: false,
			...(serverFiltered
				? {
					filtering: filters.uciNumber !== "",
					filter: (
						<ColumnTextFilter
							label={ t("views.clients.table.uci") }
							value={ filters.uciNumber }
							onChange={ value => setText("uci_number", value) }
						/>
					),
				}
				: {}),
			render: (client) => <Presence>{ client.uci_number }</Presence>,
		},
		{
			accessor: "referral_label",
			title: t("views.clients.table.referral"),
			sortable: false,
			render: (client) => <Presence>{ client.referral_label }</Presence>,
		},
		...(canFilterCaseload
			? [{
				accessor: "assigned",
				title: t("views.clients.table.assigned"),
				sortable: true,
				textAlign: "center" as const,
				render: (client: Schema.ClientsIndex) => (
					<Checkbox
						checked={ assignedToMe[client.id] === true }
						readOnly
						tabIndex={ -1 }
						aria-label={ t("views.clients.table.assigned") }
						wrapper={ false }
						style={ { pointerEvents: "none" } }
					/>
				),
			} satisfies TableColumn<Schema.ClientsIndex>]
			: []),
		{
			accessor: "facilitator_name",
			title: t("views.clients.table.facilitator"),
			sortable: false,
			render: (client) => <Presence>{ client.facilitator_name }</Presence>,
		},
		{
			accessor: "preferred_language",
			title: t("views.clients.table.language"),
			sortable: false,
			render: (client) => <Presence>{ languageLabel(client.preferred_language) }</Presence>,
		},
		{
			accessor: "household",
			title: t("views.clients.table.household"),
			sortable: false,
			defaultHidden: true,
			render: (client) => <Presence>{ client.household?.name }</Presence>,
		},
		{
			accessor: "phone_number",
			title: t("views.clients.table.phone"),
			sortable: false,
			defaultHidden: true,
			render: (client) => <SafePhoneFormatter>{ client.phone_number }</SafePhoneFormatter>,
		},
		{
			accessor: "email_address",
			title: t("views.clients.table.email"),
			sortable: false,
			defaultHidden: true,
			render: (client) => (
				client.email_address
					? <EmailFormatter>{ client.email_address }</EmailFormatter>
					: <Presence>{ null }</Presence>
			),
		},
		{
			accessor: "city",
			title: t("views.clients.table.city"),
			sortable: false,
			defaultHidden: true,
			render: (client) => <Presence>{ client.city }</Presence>,
		},
		{
			accessor: "active_at",
			title: t("views.clients.table.client_since"),
			sortable: true,
			render: (client) => <DateTimeFormatter tooltipFormats={ ["fromNow"] }>{ client.active_at }</DateTimeFormatter>,
		},
		{
			accessor: "inactive_at",
			title: t("views.clients.table.inactive_at"),
			sortable: true,
			defaultHidden: true,
			render: (client) => renderOptionalDate(client.inactive_at),
		},
		{
			accessor: "medi_cal_number",
			title: t("views.clients.table.medi_cal_number"),
			sortable: false,
			defaultHidden: true,
			render: (client) => <Presence>{ client.medi_cal_number }</Presence>,
		},
		{
			accessor: "ipp_starts_on",
			title: t("views.clients.table.ipp_starts"),
			sortable: false,
			defaultHidden: true,
			render: (client) => renderOptionalDate(client.ipp_starts_on),
		},
		{
			accessor: "ipp_ends_on",
			title: t("views.clients.table.ipp_ends"),
			sortable: false,
			defaultHidden: true,
			render: (client) => renderOptionalDate(client.ipp_ends_on),
		},
		{
			accessor: "ipp_review_on",
			title: t("views.clients.table.ipp_review"),
			sortable: false,
			defaultHidden: true,
			render: (client) => renderOptionalDate(client.ipp_review_on),
		},
		{
			accessor: "preferred_hospital",
			title: t("views.clients.table.preferred_hospital"),
			sortable: false,
			defaultHidden: true,
			render: (client) => <Presence>{ client.preferred_hospital }</Presence>,
		},
		{
			accessor: "ihss_authorized_hours",
			title: t("views.clients.table.ihss_hours"),
			sortable: false,
			defaultHidden: true,
			render: (client) => renderHours(client.ihss_authorized_hours),
		},
		{
			accessor: "ihss_share_of_cost",
			title: t("views.clients.table.ihss_share_of_cost"),
			sortable: false,
			defaultHidden: true,
			render: (client) => renderMoney(client.ihss_share_of_cost),
		},
		{
			accessor: "communication_notes",
			title: t("views.clients.table.communication_notes"),
			sortable: false,
			defaultHidden: true,
			render: (client) => renderClampedText(client.communication_notes),
		},
		{
			accessor: "ihss_notes",
			title: t("views.clients.table.ihss_notes"),
			sortable: false,
			defaultHidden: true,
			render: (client) => renderClampedText(client.ihss_notes),
		},
		{
			accessor: "actions",
			title: t("views.clients.table.actions"),
			titleClassName: "actionsCell",
			cellsClassName: "actionsCell",
			sortable: false,
			render: (client) => (
				<Group wrap="nowrap" gap="xs">
					{ canUpdates[client.id] && (
						<EditButton href={ Routes.editClient(client.slug) } />
					) }
					<ScheduleButton href={ Routes.scheduleClient(client.slug) } />
				</Group>
			),
		},
	]

	return columns
}
