import { useTranslation } from "react-i18next"

import { DateRangeMeta } from "@/features"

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
			<DateRangeMeta
				starts={ prescription.starts_at }
				ends={ prescription.ends_at }
				currentLabel={ t("views.clients.show.medical.ongoing") }
			/>
		</>
	)
}
