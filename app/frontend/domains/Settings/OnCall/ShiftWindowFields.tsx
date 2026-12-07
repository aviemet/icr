import { useTranslation } from "react-i18next"

import { Grid } from "@/components"
import { DateTimeInput } from "@/components/Inputs"

export function ShiftWindowFields() {
	const { t } = useTranslation()

	return (
		<Grid gap="sm">
			<Grid.Col span={ 12 }>
				<DateTimeInput
					name="shift.starts_at"
					label={ t("views.on_call.settings.schedule.starts_at") }
					popoverProps={ { withinPortal: false } }
					required
				/>
			</Grid.Col>
			<Grid.Col span={ 12 }>
				<DateTimeInput
					name="shift.ends_at"
					label={ t("views.on_call.settings.schedule.ends_at") }
					popoverProps={ { withinPortal: false } }
					required
				/>
			</Grid.Col>
		</Grid>
	)
}
