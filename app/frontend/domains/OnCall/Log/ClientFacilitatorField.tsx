import { useTranslation } from "react-i18next"

import { Stack, Text } from "@/components"
import { useFormField } from "@/components/Form"
import { MultiSelect } from "@/components/Inputs"

export interface LogEntryClientOption {
	value: string
	label: string
	facilitator_name: string | null
}

export interface ClientFacilitatorFieldProps {
	options: LogEntryClientOption[]
}

export function ClientFacilitatorField({ options }: ClientFacilitatorFieldProps) {
	const { t } = useTranslation()
	const [selectedClientIds] = useFormField("log_entry.client_ids")

	const ids = Array.isArray(selectedClientIds) ? selectedClientIds : []
	const selectedOptions = ids
		.map(clientId => options.find(option => option.value === clientId))
		.filter((option): option is LogEntryClientOption => option !== undefined)

	const facilitatorNames = Array.from(
		new Set(
			selectedOptions
				.map(option => option.facilitator_name)
				.filter((name): name is string => Boolean(name)),
		),
	)

	const unassignedClients = selectedOptions
		.filter(option => !option.facilitator_name)
		.map(option => option.label)

	return (
		<Stack gap={ 4 }>
			<MultiSelect
				name="log_entry.client_ids"
				label={ t("views.on_call.log.form.clients") }
				options={ options.map(option => ({
					value: option.value,
					label: option.label,
				})) }
				searchable
				clearable
			/>
			{ selectedOptions.length > 0 && (
				<Stack gap={ 2 }>
					{ facilitatorNames.length > 0 && (
						<Text size="sm" c="dimmed">
							{ t(
								facilitatorNames.length === 1
									? "views.on_call.log.form.facilitator_label"
									: "views.on_call.log.form.facilitators_label",
								{ names: facilitatorNames.join(", ") },
							) }
						</Text>
					) }
					{ unassignedClients.length > 0 && (
						<Text size="sm" c="dimmed">
							{ t("views.on_call.log.form.no_facilitator", {
								names: unassignedClients.join(", "),
							}) }
						</Text>
					) }
				</Stack>
			) }
		</Stack>
	)
}
