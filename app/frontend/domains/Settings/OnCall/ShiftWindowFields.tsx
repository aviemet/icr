import { useState } from "react"
import { useTranslation } from "react-i18next"

import { Grid } from "@/components"
import { DateTimeInput } from "@/components/Inputs"

interface ShiftWindowFieldsProps {
	startsAt: string | Date
	endsAt: string | Date
}

export function ShiftWindowFields({ startsAt, endsAt }: ShiftWindowFieldsProps) {
	const { t } = useTranslation()
	const [startValue, setStartValue] = useState<string | Date>(startsAt)
	const [endValue, setEndValue] = useState<string | Date>(endsAt)

	return (
		<Grid gap="sm">
			<Grid.Col span={ 12 }>
				<DateTimeInput
					name="shift.starts_at"
					label={ t("views.on_call.settings.schedule.starts_at") }
					value={ startValue }
					onChange={ nextValue => setStartValue(nextValue ?? "") }
					popoverProps={ { withinPortal: false } }
					required
				/>
			</Grid.Col>
			<Grid.Col span={ 12 }>
				<DateTimeInput
					name="shift.ends_at"
					label={ t("views.on_call.settings.schedule.ends_at") }
					value={ endValue }
					onChange={ nextValue => setEndValue(nextValue ?? "") }
					popoverProps={ { withinPortal: false } }
					required
				/>
			</Grid.Col>
		</Grid>
	)
}
