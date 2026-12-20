import { useMemo, useState } from "react"
import { useTranslation } from "react-i18next"

import { Badge, Group, Stack, Text } from "@/components"
import { CollectionPanel } from "@/features"
import {
	AdministrationSummary,
	DOSE_STATUS_CODES,
	DOSE_STATUS_COLORS,
	DOSE_STATUSES,
	formatClock,
	isDoseOverdue,
} from "@/features/Mar"

import { type MarBoardPayload } from "./marBoard"
import { MarDoseDrawer } from "./MarDoseDrawer"
import * as classes from "./MarMonthGrid.css"

interface MarMonthGridProps {
	board: MarBoardPayload
}

export function MarMonthGrid({ board }: MarMonthGridProps) {
	const { t } = useTranslation()
	const [selectedDoseId, setSelectedDoseId] = useState<string | null>(null)
	const now = new Date()

	const dosesById = useMemo(() => new Map(board.doses.map(dose => [dose.id, dose])), [board.doses])
	const prescriptionsById = useMemo(
		() => new Map(board.prescriptions.map(prescription => [prescription.id, prescription])),
		[board.prescriptions],
	)
	const selectedDose = selectedDoseId ? dosesById.get(selectedDoseId) ?? null : null

	return (
		<Stack gap="md">
			<Group gap="xs">
				{ DOSE_STATUSES.filter(status => DOSE_STATUS_CODES[status]).map(status => (
					<Badge key={ status } size="sm" variant="light" color={ DOSE_STATUS_COLORS[status] }>
						{ DOSE_STATUS_CODES[status] } = { t(`views.medications.dose_status.${status}`) }
					</Badge>
				)) }
			</Group>

			{ board.rows.length === 0
				? <Text size="sm" c="dimmed">{ t("views.medications.mar.empty_month") }</Text>
				: (
					<div className={ classes.scroller }>
						<table className={ classes.grid }>
							<thead>
								<tr>
									<th className={ classes.medicationCell }>{ t("views.medications.mar.medication") }</th>
									{ board.days.map(day => <th key={ day }>{ Number(day.slice(8, 10)) }</th>) }
								</tr>
							</thead>
							<tbody>
								{ board.rows.map(row => {
									const prescription = prescriptionsById.get(row.prescription_id)
									return (
										<tr key={ row.key }>
											<td className={ classes.medicationCell }>
												<Text size="xs" fw={ 600 }>{ prescription?.medication_name }</Text>
												<Text size="xs" c="dimmed">{ prescription?.dose_label } - { formatClock(row.clock) }</Text>
											</td>
											{ board.days.map(day => {
												const doseId = row.cells[day]
												const dose = doseId ? dosesById.get(doseId) : undefined
												if(!dose) return <td key={ day } />

												const overdue = isDoseOverdue(dose, now)
												const color = overdue ? "red" : DOSE_STATUS_COLORS[dose.status]
												return (
													<td key={ day }>
														<button
															type="button"
															className={ classes.cellButton }
															style={ { color: `var(--mantine-color-${color}-7)` } }
															aria-label={ t("views.medications.mar.cell_label", {
																medication: prescription?.medication_name ?? "",
																day,
																status: t(`views.medications.dose_status.${overdue ? "overdue" : dose.status}`),
															}) }
															onClick={ () => setSelectedDoseId(dose.id) }
														>
															{ overdue ? "!" : DOSE_STATUS_CODES[dose.status] || "-" }
														</button>
													</td>
												)
											}) }
										</tr>
									)
								}) }
							</tbody>
						</table>
					</div>
				) }

			<CollectionPanel
				title={ t("views.medications.mar.prn_title") }
				count={ board.prn_administrations.length }
				emptyLabel={ t("views.medications.mar.prn_empty") }
			>
				{ board.prn_administrations.map(administration => (
					<Stack key={ administration.id } gap={ 2 } p="xs">
						<Text size="sm" fw={ 600 }>{ prescriptionsById.get(administration.prescription_id)?.medication_name }</Text>
						<AdministrationSummary administration={ administration } />
					</Stack>
				)) }
			</CollectionPanel>

			<MarDoseDrawer
				dose={ selectedDose }
				prescription={ selectedDose ? prescriptionsById.get(selectedDose.prescription_id) : undefined }
				onClose={ () => setSelectedDoseId(null) }
			/>
		</Stack>
	)
}
