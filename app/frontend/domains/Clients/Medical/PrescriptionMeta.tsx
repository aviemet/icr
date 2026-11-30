import { useTranslation } from "react-i18next"

import { DateTimeFormatter } from "@/components/Formatters"

interface PrescriptionMetaProps {
	prescription: Schema.PrescriptionsPersisted
}

export function PrescriptionMeta({ prescription }: PrescriptionMetaProps) {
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

	return (
		<>
			{ label && <span>{ label }</span> }
			<span>
				{ t("views.clients.show.medical.doctor") }:{ " " }
				{ prescription.doctor?.person?.name || prescription.doctor?.name || "-" }
			</span>
			<span>
				{ prescription.starts_at
					? <DateTimeFormatter>{ prescription.starts_at }</DateTimeFormatter>
					: "-" }
				{ " - " }
				{ prescription.ends_at
					? <DateTimeFormatter>{ prescription.ends_at }</DateTimeFormatter>
					: t("views.clients.show.medical.ongoing") }
			</span>
		</>
	)
}
