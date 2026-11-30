import { useState } from "react"
import { useTranslation } from "react-i18next"

import { Group, Text } from "@/components"
import { Checkbox, NumberInput } from "@/components/Inputs"
import { formatter } from "@/lib"

export interface IhssShiftCellProps {
	checked: boolean
	requestedHours?: number | null
	appliedHours?: number | null
	durationHours: number
	disabled?: boolean
	saving?: boolean
	onToggle: (next: { ihss: boolean, ihssHours?: number | null }) => void
}

export function IhssShiftCell({
	checked,
	requestedHours,
	appliedHours,
	durationHours,
	disabled = false,
	saving = false,
	onToggle,
}: IhssShiftCellProps) {
	const { t } = useTranslation()
	const [hoursValue, setHoursValue] = useState<number | string>(requestedHours ?? "")
	const capped = checked &&
		typeof appliedHours === "number" &&
		typeof requestedHours === "number" &&
		appliedHours < requestedHours - 0.001

	return (
		<Group gap={ 6 } wrap="nowrap" align="center">
			<Checkbox
				aria-label={ t("views.timesheets.employee_review.ihss") }
				checked={ checked }
				disabled={ disabled || saving }
				onChange={ event => {
					const next = event.currentTarget.checked
					onToggle({
						ihss: next,
						ihssHours: next
							? (typeof hoursValue === "number" ? hoursValue : null)
							: null,
					})
				} }
			/>
			{ checked && (
				<NumberInput
					name="ihss_hours"
					label=""
					value={ hoursValue }
					placeholder={ formatter.number.decimal(durationHours, 2) }
					min={ 0 }
					max={ durationHours }
					decimalScale={ 2 }
					disabled={ disabled || saving }
					w={ 88 }
					onChange={ value => {
						setHoursValue(value ?? "")
					} }
					onBlur={ () => {
						const nextHours = typeof hoursValue === "number" ? hoursValue : null
						if(nextHours === (requestedHours ?? null)) return
						onToggle({ ihss: true, ihssHours: nextHours })
					} }
				/>
			) }
			{ capped && (
				<Text size="xs" c="red">
					{ t("views.pay_periods.ihss.applied_of_requested", {
						applied: formatter.number.decimal(appliedHours ?? 0, 2),
						requested: formatter.number.decimal(requestedHours ?? 0, 2),
					}) }
				</Text>
			) }
		</Group>
	)
}
