import dayjs from "dayjs"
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
			initialData={ {
				shift: {
					starts_at: dayjs(period.starts_at).toISOString(),
					ends_at: dayjs(period.ends_at).toISOString(),
				},
			} }
		>
			<Stack gap="sm">
				<ShiftWindowFields />
				<Submit>{ t("views.on_call.settings.schedule.save_times") }</Submit>
			</Stack>
		</Form>
	)
}
