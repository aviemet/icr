import { useTranslation } from "react-i18next"

import { Badge, Group } from "@/components"
import { DateRangeMeta } from "@/features"
import { formatClock } from "@/features/Mar"

import { currentSchedule } from "./prescriptionHelpers"

interface PrescriptionMetaProps {
	prescription: Schema.PrescriptionsPersisted
	marEnabled?: boolean
}

export function PrescriptionMeta({ prescription, marEnabled = false }: PrescriptionMetaProps) {
	const { t } = useTranslation()
	const dosage = prescription.dosage
	const amount = dosage
		? `${dosage.amount ?? ""} ${dosage.amount_unit ?? ""}`.trim()
		: ""
	const frequency = dosage
		? `${dosage.freq_amount ?? ""} ${dosage.freq_period ?? ""}`.trim()
		: ""
	const method = dosage?.administration_method || ""
	const label = [
		amount,
		frequency ? t("views.clients.show.medical.every", { frequency }) : "",
		method,
	].filter(Boolean).join(" - ")
	const schedule = marEnabled && !prescription.prn ? currentSchedule(prescription) : undefined

	return (
		<>
			{ label && <span>{ label }</span> }
			<span>
				{ t("views.clients.show.medical.doctor") }:{ " " }
				{ prescription.doctor?.person?.name || prescription.doctor?.name || "-" }
			</span>
			<DateRangeMeta
				starts={ prescription.starts_at }
				ends={ prescription.ends_at }
				currentLabel={ t("views.clients.show.medical.ongoing") }
			/>
			{ marEnabled && (
				<Group gap={ 4 } component="span">
					<Badge size="xs" variant="light" color="gray">
						{ t(`views.medications.modes.${prescription.administration_mode}`) }
					</Badge>
					{ prescription.prn && <Badge size="xs" variant="light" color="blue">{ t("views.medications.prn") }</Badge> }
					{ prescription.controlled_schedule && (
						<Badge size="xs" variant="light" color="red">
							{ t(`views.medications.controlled_schedules.${prescription.controlled_schedule}`) }
						</Badge>
					) }
					{ prescription.discontinued_at && (
						<Badge size="xs" variant="light" color="orange">{ t("views.medications.orders.discontinued") }</Badge>
					) }
				</Group>
			) }
			{ schedule && schedule.times_of_day.length > 0 && (
				<span>{ t("views.medications.orders.given_at", { times: schedule.times_of_day.map(formatClock).join(", ") }) }</span>
			) }
			{ marEnabled && prescription.track_inventory && prescription.on_hand !== undefined && (
				<span>{ t("views.medications.supply.on_hand", { count: prescription.on_hand }) }</span>
			) }
			{ prescription.discontinued_reason && <span>{ prescription.discontinued_reason }</span> }
		</>
	)
}
