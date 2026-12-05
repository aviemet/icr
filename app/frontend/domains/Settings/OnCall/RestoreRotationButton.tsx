import { router } from "@inertiajs/react"
import { useState } from "react"
import { useTranslation } from "react-i18next"

import { Stack, Text } from "@/components"
import { Button } from "@/components/Button"
import { useCalendarContext } from "@/components/Calendar"
import { Routes } from "@/lib"

interface RestoreRotationButtonProps {
	periodId: string
}

export function RestoreRotationButton({ periodId }: RestoreRotationButtonProps) {
	const { t } = useTranslation()
	const { closePopover } = useCalendarContext()
	const [message, setMessage] = useState<string | null>(null)

	return (
		<Stack gap={ 2 }>
			<Button
				color="red"
				variant="subtle"
				size="compact-xs"
				onClick={ () => router.delete(Routes.settingsOnCallShift(periodId), {
					onSuccess: closePopover,
					onError: errors => setMessage(errors.base ?? null),
				}) }
			>
				{ t("views.on_call.settings.schedule.restore_rotation") }
			</Button>
			<Text size="xs" c="dimmed">{ t("views.on_call.settings.schedule.restore_rotation_hint") }</Text>
			{ message && <Text size="sm" c="red">{ message }</Text> }
		</Stack>
	)
}
