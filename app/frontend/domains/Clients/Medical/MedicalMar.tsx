import { router } from "@inertiajs/react"
import { useTranslation } from "react-i18next"

import { ActionIcon, Button, Group, Stack, Text, Title } from "@/components"
import { DownloadIcon, NextIcon, PreviousIcon } from "@/components/Icons"
import { MedPassClientButton } from "@/domains/Mar/MedPassClientButton"
import { Routes } from "@/lib"

import { monthLabel, shiftMonth, type MarBoardPayload } from "./marBoard"
import { MarMonthGrid } from "./MarMonthGrid"

interface MedicalMarProps {
	clientSlug: string
	board: MarBoardPayload | null | undefined
	canMedPass?: boolean
}

export function MedicalMar({ clientSlug, board, canMedPass = false }: MedicalMarProps) {
	const { t } = useTranslation()

	if(!board) {
		return <Text size="sm" c="dimmed">{ t("views.medications.mar.unavailable") }</Text>
	}

	const visit = (month: string) => {
		router.reload({
			data: { tab: "medical", section: "mar", month },
			only: ["mar_board"],
		})
	}

	return (
		<Stack gap="md">
			<Group justify="space-between">
				<Group gap="xs">
					<ActionIcon variant="subtle" aria-label={ t("views.medications.mar.previous_month") } onClick={ () => visit(shiftMonth(board.month, -1)) }>
						<PreviousIcon />
					</ActionIcon>
					<Title order={ 4 }>{ monthLabel(board.month) }</Title>
					<ActionIcon variant="subtle" aria-label={ t("views.medications.mar.next_month") } onClick={ () => visit(shiftMonth(board.month, 1)) }>
						<NextIcon />
					</ActionIcon>
				</Group>
				<Group gap="xs" wrap="nowrap">
					{ canMedPass && <MedPassClientButton clientSlug={ clientSlug } size="sm" /> }
					<Button
						component="a"
						href={ Routes.marPdfClient(clientSlug, { month: board.month }) }
						target="_blank"
						variant="light"
						leftSection={ <DownloadIcon size={ 16 } /> }
					>
						{ t("views.medications.mar.download_pdf") }
					</Button>
				</Group>
			</Group>
			<MarMonthGrid board={ board } />
		</Stack>
	)
}
