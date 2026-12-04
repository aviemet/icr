import { router } from "@inertiajs/react"
import { useState } from "react"
import { useTranslation } from "react-i18next"

import { Stack, Text } from "@/components"
import { Button } from "@/components/Button"
import { useCalendarContext } from "@/components/Calendar"
import { Routes } from "@/lib"

interface RemoveShiftButtonProps {
	periodId: string
}

export function RemoveShiftButton({ periodId }: RemoveShiftButtonProps) {
	const { t } = useTranslation()
	const { closePopover } = useCalendarContext()
	const [message, setMessage] = useState<string | null>(null)

	return (
		<Stack gap="xs">
			<Button
				color="red"
				variant="light"
				onClick={ () => router.delete(Routes.settingsOnCallShift(periodId), {
					onSuccess: closePopover,
					onError: errors => setMessage(errors.base ?? null),
				}) }
			>
				{ t("views.on_call.settings.schedule.remove") }
			</Button>
			{ message && <Text size="sm" c="red">{ message }</Text> }
		</Stack>
	)
}
