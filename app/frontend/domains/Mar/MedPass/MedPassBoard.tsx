import { useMemo, useState } from "react"
import { useTranslation } from "react-i18next"

import { Alert, Button, Divider, Modal, SimpleGrid, Stack, Text, Title } from "@/components"
import { MedicationIcon } from "@/components/Icons"
import { RecordFormPage } from "@/features"
import { CountHistory } from "@/features/Mar"
import { useInterval, usePermissions } from "@/lib/hooks"

import { ClientBanner } from "./ClientBanner"
import { ClientSwitcher } from "./ClientSwitcher"
import { DoseSection } from "./DoseSection"
import { groupDoses, type MedPassPayload } from "./medPass"
import { PrnCard } from "./PrnCard"
import { ShiftCountForm } from "./ShiftCountForm"

interface MedPassBoardProps {
	payload: MedPassPayload
}

export function MedPassBoard({ payload }: MedPassBoardProps) {
	const { t } = useTranslation()
	const { can } = usePermissions()
	const [now, setNow] = useState(() => new Date())
	useInterval(() => setNow(new Date()), 60 * 1000, { autoInvoke: true })

	const prescriptions = useMemo(
		() => new Map(payload.prescriptions.map(prescription => [prescription.id, prescription])),
		[payload.prescriptions],
	)
	const groups = useMemo(() => groupDoses(payload.doses, now), [payload.doses, now])
	const prnPrescriptions = payload.prescriptions.filter(prescription => prescription.prn && prescription.active)
	const countable = payload.prescriptions.filter(prescription => payload.countable_prescription_ids.includes(prescription.id))
	const medicationNames = useMemo(
		() => new Map(payload.prescriptions.map(prescription => [prescription.id, prescription.medication_name ?? ""])),
		[payload.prescriptions],
	)
	const canVoidAny = can("mar/administrations", "void")
	const client = payload.client
	const title = t("views.medications.med_pass.title")

	return (
		<RecordFormPage
			title={ title }
			description={ t("views.medications.med_pass.description") }
			icon={ <MedicationIcon size={ 16 } /> }
			actions={ <ClientSwitcher clients={ payload.clients } selectedSlug={ client?.slug ?? null } /> }
		>
			{ !client
				? <Text c="dimmed">{ t("views.medications.med_pass.no_client_selected") }</Text>
				: (
					<Stack gap="lg">
						<ClientBanner client={ client } />
						{ !payload.gate.allowed && payload.gate.message && (
							<Alert color="red" variant="light" title={ t("views.medications.med_pass.read_only") }>
								{ payload.gate.message }
							</Alert>
						) }

						<DoseSection
							title={ t("views.medications.med_pass.sections.attention") }
							emptyLabel={ t("views.medications.med_pass.sections.attention_empty") }
							doses={ groups.attention }
							prescriptions={ prescriptions }
							clientName={ client.name }
							payload={ payload }
							canVoidAny={ canVoidAny }
							now={ now }
							tone="red"
						/>

						<Stack gap="xs">
							<Title order={ 4 }>{ t("views.medications.med_pass.sections.prn") }</Title>
							{ prnPrescriptions.length === 0
								? <Text size="sm" c="dimmed">{ t("views.medications.med_pass.sections.prn_empty") }</Text>
								: (
									<SimpleGrid cols={ { base: 1, md: 2 } } spacing="sm">
										{ prnPrescriptions.map(prescription => (
											<PrnCard
												key={ prescription.id }
												prescription={ prescription }
												administrations={ payload.prn_administrations.filter(administration => administration.prescription_id === prescription.id) }
												clientName={ client.name }
												payload={ payload }
												canVoidAny={ canVoidAny }
												now={ now }
											/>
										)) }
									</SimpleGrid>
								) }
						</Stack>

						<DoseSection
							title={ t("views.medications.med_pass.sections.upcoming") }
							emptyLabel={ t("views.medications.med_pass.sections.upcoming_empty") }
							doses={ groups.upcoming }
							prescriptions={ prescriptions }
							clientName={ client.name }
							payload={ payload }
							canVoidAny={ canVoidAny }
							now={ now }
						/>

						<DoseSection
							title={ t("views.medications.med_pass.sections.completed") }
							emptyLabel={ t("views.medications.med_pass.sections.completed_empty") }
							doses={ groups.completed }
							prescriptions={ prescriptions }
							clientName={ client.name }
							payload={ payload }
							canVoidAny={ canVoidAny }
							now={ now }
						/>

						{ countable.length > 0 && (
							<Stack gap="xs">
								<Divider />
								<Title order={ 4 }>{ t("views.medications.counts.title") }</Title>
								<Text size="sm" c="dimmed">{ t("views.medications.counts.description") }</Text>
								{ payload.gate.allowed && (
									<Modal
										title={ t("views.medications.counts.title") }
										size="lg"
										trigger={ <Button variant="light" w="fit-content">{ t("views.medications.counts.start") }</Button> }
									>
										<ShiftCountForm
											clientId={ client.id }
											prescriptions={ countable }
											stepUp={ payload.step_up }
											witnessOptions={ payload.witness_options }
										/>
									</Modal>
								) }
								<CountHistory counts={ payload.recent_counts } medicationNames={ medicationNames } />
							</Stack>
						) }
					</Stack>
				) }
		</RecordFormPage>
	)
}
