import { useState } from "react"
import { useTranslation } from "react-i18next"

import { Text } from "@/components"
import { NumberInput } from "@/components/Inputs"
import { formatter } from "@/lib"

export interface MileageCellProps {
	value?: string | number | null
	canEdit: boolean
	saving?: boolean
	onSave: (mileage: number | null) => void
}

function parseMileage(value: string | number | null | undefined): number | null {
	if(value === null || value === undefined || value === "") return null
	const numeric = typeof value === "number" ? value : Number(value)
	return Number.isFinite(numeric) ? numeric : null
}

export function MileageCell({
	value,
	canEdit,
	saving = false,
	onSave,
}: MileageCellProps) {
	const { t } = useTranslation()
	const initial = parseMileage(value)
	const [draft, setDraft] = useState<number | string>(initial ?? "")

	if(!canEdit) {
		return (
			<Text size="sm">
				{ initial === null ? t("views.timesheets.index.no_value") : formatter.number.decimal(initial, 2) }
			</Text>
		)
	}

	return (
		<NumberInput
			name="mileage"
			label=""
			aria-label={ t("views.timesheets.employee_review.miles") }
			value={ draft }
			min={ 0 }
			decimalScale={ 2 }
			disabled={ saving }
			w={ 88 }
			onChange={ next => {
				setDraft(next ?? "")
			} }
			onBlur={ () => {
				const nextMileage = typeof draft === "number" ? draft : parseMileage(draft)
				if(nextMileage === initial) return
				onSave(nextMileage)
			} }
		/>
	)
}
