import { Loader } from "@mantine/core"
import { useTranslation } from "react-i18next"

import { ActionIcon, Text } from "@/components"
import { CopyIcon, CrossIcon } from "@/components/Icons"
import { formatter } from "@/lib"

import { type CopiedShift } from "./pasteShift"
import * as classes from "./PasteShiftBanner.css"

interface PasteShiftBannerProps {
	copiedShift: CopiedShift | null
	pasting: boolean
	onCancel: () => void
}

export function PasteShiftBanner({ copiedShift, pasting, onCancel }: PasteShiftBannerProps) {
	const { t } = useTranslation()

	if(!copiedShift) return null

	const timeRange = `${formatter.datetime.dateTimeShort(copiedShift.startsAt)} - ${formatter.datetime.dateTimeShort(copiedShift.endsAt)}`

	return (
		<div className={ classes.anchor }>
			<div className={ classes.pill } role="status">
				{ pasting ? <Loader size="xs" /> : <CopyIcon size={ 18 } /> }
				<Text size="sm" fw={ 500 } className={ classes.label }>
					{ pasting
						? t("views.clients.schedule.paste_shift.saving")
						: t("views.clients.schedule.paste_shift.pasting", {
							name: copiedShift.assigneeLabel,
							timeRange,
						}) }
				</Text>
				<ActionIcon
					variant="subtle"
					radius="xl"
					aria-label={ t("views.common.actions.cancel") }
					onClick={ onCancel }
					disabled={ pasting }
				>
					<CrossIcon size={ 14 } />
				</ActionIcon>
			</div>
		</div>
	)
}
