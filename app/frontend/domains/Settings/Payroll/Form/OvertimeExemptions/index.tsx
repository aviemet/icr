import { useTranslation } from "react-i18next"

import { Button, Modal } from "@/components"
import { PlusIcon } from "@/components/Icons"
import { FormBand } from "@/features"

import { serviceTypeOptionsFromServiceTypes } from "./criterionUtils"
import { ExemptionFormModalBody } from "./ExemptionFormModalBody"
import { ExemptionsTable } from "./ExemptionsTable"

interface OvertimeExemptionsProps {
	overtime_exemptions: Schema.OvertimeExemption[]
	service_types: Schema.ServiceType[]
}

export function OvertimeExemptions({ overtime_exemptions, service_types }: OvertimeExemptionsProps) {
	const { t } = useTranslation()
	const serviceTypeOptions = serviceTypeOptionsFromServiceTypes(service_types)

	return (
		<FormBand
			title={ t("views.settings.payroll.overtime_exemptions.title") }
			description={ t("views.settings.payroll.overtime_exemptions.description") }
			actions={ (
				<Modal
					title={ t("views.settings.payroll.overtime_exemptions.form_title_create") }
					size="xl"
					trigger={ (
						<Button size="xs" variant="light" leftSection={ <PlusIcon size={ 14 } /> }>
							{ t("views.settings.payroll.overtime_exemptions.add") }
						</Button>
					) }
				>
					<ExemptionFormModalBody serviceTypeOptions={ serviceTypeOptions } />
				</Modal>
			) }
		>
			<ExemptionsTable
				exemptions={ overtime_exemptions }
				serviceTypeOptions={ serviceTypeOptions }
			/>
		</FormBand>
	)
}
