import { Modal } from "@mantine/core"
import { useState } from "react"
import { useTranslation } from "react-i18next"

import { Button, Group, Stack, Text } from "@/components"
import { datetime } from "@/lib/formatters"

import { combineShifts, type ShiftCombineOffer } from "./combineOffers"

type CombineShiftModalProps = {
	offers: ShiftCombineOffer[]
	opened: boolean
	onClose: () => void
	onCombined: () => void
}

export function CombineShiftModal({
	offers,
	opened,
	onClose,
	onCombined,
}: CombineShiftModalProps) {
	const { t } = useTranslation()
	const [busyId, setBusyId] = useState<string | null>(null)

	const handleCombine = async (offer: ShiftCombineOffer) => {
		setBusyId(offer.later_shift_id)
		try {
			await combineShifts(offer.earlier_shift_id, offer.later_shift_id)
			onCombined()
		} finally {
			setBusyId(null)
		}
	}

	return (
		<Modal
			opened={ opened }
			onClose={ onClose }
			title={ t("views.shift_templates.combine.title") }
		>
			<Stack gap="md">
				<Text size="sm">{ t("views.shift_templates.combine.help") }</Text>
				{ offers.map(offer => (
					<Group key={ `${offer.earlier_shift_id}-${offer.later_shift_id}` } justify="space-between">
						<Text size="sm">
							{ t("views.shift_templates.combine.window", {
								name: offer.employee_name ?? "",
								start: datetime.timeShort(offer.starts_at),
								end: datetime.timeShort(offer.ends_at),
							}) }
						</Text>
						<Button
							onClick={ () => { void handleCombine(offer) } }
							loading={ busyId === offer.later_shift_id }
						>
							{ t("views.shift_templates.combine.confirm") }
						</Button>
					</Group>
				)) }
				<Group justify="flex-end">
					<Button variant="default" onClick={ onClose }>
						{ t("views.shift_templates.combine.keep") }
					</Button>
				</Group>
			</Stack>
		</Modal>
	)
}
