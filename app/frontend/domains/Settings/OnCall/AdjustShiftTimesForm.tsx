import { useTranslation } from "react-i18next"

import { Stack } from "@/components"
import { useCalendarContext } from "@/components/Calendar"
import { Form, Submit } from "@/components/Form"
import { Routes } from "@/lib"

import { ShiftWindowFields } from "./ShiftWindowFields"

interface AdjustShiftTimesFormProps {
	period: Schema.OnCallPeriod
}

export function AdjustShiftTimesForm({ period }: AdjustShiftTimesFormProps) {
	const { t } = useTranslation()
	const { closePopover } = useCalendarContext()

	return (
		<Form
			action={ Routes.settingsOnCallShift(period.id) }
			method="patch"
			onSuccess={ closePopover }
		>
			<Stack gap="sm">
				<ShiftWindowFields startsAt={ period.starts_at } endsAt={ period.ends_at } />
				<Submit>{ t("views.on_call.settings.schedule.save_times") }</Submit>
			</Stack>
		</Form>
	)
}
