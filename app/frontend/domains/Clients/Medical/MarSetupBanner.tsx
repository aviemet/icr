import { useTranslation } from "react-i18next"

import { Alert, List } from "@/components"

import { currentSchedule } from "./prescriptionHelpers"

interface MarSetupBannerProps {
	prescriptions: Schema.PrescriptionsPersisted[]
}

export function MarSetupBanner({ prescriptions }: MarSetupBannerProps) {
	const { t } = useTranslation()
	const unscheduled = prescriptions.filter(prescription => {
		if(prescription.prn || prescription.discontinued_at) return false
		const schedule = currentSchedule(prescription)
		return !schedule || schedule.times_of_day.length === 0 || Boolean(schedule.ends_on)
	})

	if(unscheduled.length === 0) return null

	return (
		<Alert color="yellow" variant="light" title={ t("views.medications.orders.setup_title", { count: unscheduled.length }) }>
			{ t("views.medications.orders.setup_body") }
			<List size="sm" mt="xs">
				{ unscheduled.map(prescription => (
					<List.Item key={ prescription.id }>{ prescription.medication?.name }</List.Item>
				)) }
			</List>
		</Alert>
	)
}
