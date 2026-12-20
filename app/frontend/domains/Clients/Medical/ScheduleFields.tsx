import { useTranslation } from "react-i18next"

import { Grid } from "@/components"
import { MultiSelect, NumberInput } from "@/components/Inputs"

import { ScheduleTimesInput } from "./ScheduleTimesInput"

const WEEKDAYS = [0, 1, 2, 3, 4, 5, 6]

interface ScheduleFieldsProps {
	prefix: string
}

export function ScheduleFields({ prefix }: ScheduleFieldsProps) {
	const { t } = useTranslation()
	const dayOptions = WEEKDAYS.map(day => ({
		value: String(day),
		label: t(`views.medications.orders.weekdays.${day}`),
	}))

	return (
		<Grid>
			<Grid.Col span={ 12 }>
				<ScheduleTimesInput name={ `${prefix}.times_of_day` } label={ t("views.medications.orders.times_of_day") } />
			</Grid.Col>
			<Grid.Col span={ { xs: 12, sm: 6 } }>
				<MultiSelect
					name={ `${prefix}.days_of_week` }
					label={ t("views.medications.orders.days_of_week") }
					placeholder={ t("views.medications.orders.every_day") }
					options={ dayOptions }
					clearable
				/>
			</Grid.Col>
			<Grid.Col span={ { xs: 6, sm: 3 } }>
				<NumberInput
					name={ `${prefix}.window_before_minutes` }
					label={ t("views.medications.orders.window_before") }
					min={ 0 }
					max={ 720 }
				/>
			</Grid.Col>
			<Grid.Col span={ { xs: 6, sm: 3 } }>
				<NumberInput
					name={ `${prefix}.window_after_minutes` }
					label={ t("views.medications.orders.window_after") }
					min={ 0 }
					max={ 720 }
				/>
			</Grid.Col>
		</Grid>
	)
}
