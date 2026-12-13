import dayjs from "dayjs"
import { useTranslation } from "react-i18next"

import { Stack, Text } from "@/components"

type ApplyWeekDayProps = {
	day: Date
	inMonth: boolean
	occupied: boolean
}

export function ApplyWeekDay({ day, inMonth, occupied }: ApplyWeekDayProps) {
	const { t } = useTranslation()

	return (
		<Stack
			gap={ 0 }
			align="center"
			title={ occupied ? t("views.shift_templates.apply.has_shifts") : t("views.shift_templates.apply.empty_day") }
			style={ {
				padding: "4px 0",
				borderRadius: 6,
				background: occupied ? "var(--mantine-color-orange-light)" : undefined,
			} }
		>
			<Text size="sm" ta="center" c={ inMonth ? undefined : "dimmed" } fw={ occupied ? 700 : 400 }>
				{ dayjs(day).date() }
			</Text>
			{ occupied && (
				<Text size="xs" ta="center" c="orange">
					{ t("views.shift_templates.apply.has_shifts") }
				</Text>
			) }
		</Stack>
	)
}
