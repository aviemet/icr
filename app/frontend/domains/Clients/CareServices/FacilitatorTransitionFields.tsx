import { useTranslation } from "react-i18next"

import { Stack, Text } from "@/components"
import { DateInput, Select } from "@/components/Inputs"

export interface FacilitatorOption {
	value: string
	label: string
}

interface FacilitatorTransitionFieldsProps {
	facilitatorOptions: FacilitatorOption[]
	currentName: string
	managerId: string | null
	onManagerIdChange: (value: string | null) => void
	endsAt: string
	onEndsAtChange: (value: string) => void
	startsAt: string
	onStartsAtChange: (value: string) => void
	excludeManagerId?: string
	disabled?: boolean
}

export function FacilitatorTransitionFields({
	facilitatorOptions,
	currentName,
	managerId,
	onManagerIdChange,
	endsAt,
	onEndsAtChange,
	startsAt,
	onStartsAtChange,
	excludeManagerId,
	disabled = false,
}: FacilitatorTransitionFieldsProps) {
	const { t } = useTranslation()
	const options = excludeManagerId
		? facilitatorOptions.filter((option) => option.value !== excludeManagerId)
		: facilitatorOptions
	const incomingLabel = options.find((option) => option.value === managerId)?.label
	const showDates = Boolean(managerId && managerId !== excludeManagerId)

	return (
		<Stack gap="sm">
			<Select
				name="manager_id"
				label={ t("views.clients.show.care.facilitator") }
				options={ options }
				value={ managerId }
				onChange={ onManagerIdChange }
				searchable
				clearable={ false }
				disabled={ disabled }
				required
			/>
			{ showDates && (
				<>
					<Text size="sm" c="dimmed">
						{ t("views.clients.show.care.change_hint", {
							current: currentName,
							incoming: incomingLabel ?? t("views.clients.show.care.new_facilitator"),
						}) }
					</Text>
					<DateInput
						name="ends_at"
						label={ t("views.clients.show.care.last_day", { name: currentName }) }
						value={ endsAt || undefined }
						onChange={ (value) => onEndsAtChange(typeof value === "string" ? value : "") }
						clearable={ false }
						disabled={ disabled }
						required
					/>
					<DateInput
						name="starts_at"
						label={ t("views.clients.show.care.first_day", {
							name: incomingLabel ?? t("views.clients.show.care.new_facilitator"),
						}) }
						value={ startsAt || undefined }
						onChange={ (value) => onStartsAtChange(typeof value === "string" ? value : "") }
						clearable={ false }
						disabled={ disabled }
						required
					/>
				</>
			) }
		</Stack>
	)
}
