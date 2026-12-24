import { useTranslation } from "react-i18next"

import { Badge, Presence, ScheduleButton, Text } from "@/components"
import { DateTimeFormatter } from "@/components/Formatters"
import {
	ControlledLedger,
	MedicalAppointments,
	MedicalHospitalVisits,
	MedicalMar,
	MedicalMedications,
	MedicalOverview,
	NO_MEDICATION_ACCESS,
	UNVERIFIED_STEP_UP,
	type ControlledLedgerPayload,
	type MarBoardPayload,
	type MedicationProps,
} from "@/domains/Clients/Medical"
import { ClientPortrait } from "@/domains/Clients/Portrait"
import { RecordShowShell } from "@/features"
import { Routes } from "@/lib"
import { useFeatures, usePermissions } from "@/lib/hooks"

import Attendants from "./Attendants"
import Care from "./Care"
import Compliance from "./Compliance"
import Contacts from "./Contacts"
import Documents from "./Documents"
import Emergency from "./Emergency"
import HealthPassport from "./HealthPassport"
import Incidents from "./Incidents"
import Isp from "./Isp"
import Overview from "./Overview"
import Profile from "./Profile"
import ServicePlanning from "./ServicePlanning"
import Templates from "./Templates"
import Trainings from "./Trainings"


export interface ShowClientProps extends MedicationProps {
	client: Schema.ClientsShow
	can_update?: boolean
	can_view_open_shifts?: boolean
	open_shifts_count?: number
	training_options?: Schema.EmployeeTrainingsOptions[]
	regional_center_options?: Schema.RegionalCentersOptions[]
	facilitator_options?: Schema.CaseloadsFacilitator[]
	matching_tag_options?: Schema.MatchingTagsOptions[]
	isp_template_options?: Schema.IspTemplatesOptions[]
	mar_board?: MarBoardPayload | null
	controlled_ledger?: ControlledLedgerPayload | null
}

const ShowClient = ({
	client,
	can_view_open_shifts = false,
	open_shifts_count = 0,
	training_options = [],
	regional_center_options = [],
	facilitator_options = [],
	matching_tag_options = [],
	isp_template_options = [],
	medication_access,
	pharmacy_options = [],
	witness_options = [],
	step_up = UNVERIFIED_STEP_UP,
	mar_board,
	controlled_ledger,
}: ShowClientProps) => {
	const { t } = useTranslation()
	const { can } = usePermissions()
	const { enabled } = useFeatures()
	const title = client?.person?.name || t("views.clients.show.title")
	const isActive = Boolean(client.active_at)
	const medicationAccess = medication_access ?? NO_MEDICATION_ACCESS
	const showMar = enabled("medication_administration") && medicationAccess.view_mar
	const showCompliance = enabled("compliance_forms") && (
		can("compliance/form_submissions", "index") || can("compliance/form_submissions", "show")
	)

	return (
		<RecordShowShell
			title={ title }
			breadcrumbs={ [
				{ title: t("views.clients.index.title"), href: Routes.clients() },
				{ title, href: Routes.client(client.slug) },
			] }
			avatar={ <ClientPortrait client={ client } /> }
			badge={ isActive
				? <Badge color="green" variant="light">Active</Badge>
				: undefined }
			meta={ (
				<>
					<Text size="sm" c="dimmed" component="span">
						{ t("views.clients.show.overview.client_number") }: <Presence>{ client.number }</Presence>
					</Text>
					{ client.active_at && (
						<Text size="sm" c="dimmed" component="span">
							Since <DateTimeFormatter>{ client.active_at }</DateTimeFormatter>
						</Text>
					) }
				</>
			) }
			actions={ <ScheduleButton href={ Routes.scheduleClient(client.slug) } appearance="button" /> }
			tabs={ [
				{
					id: "overview",
					label: t("views.clients.show.tabs.overview"),
					panel: <Overview client={ client } can_view_open_shifts={ can_view_open_shifts } open_shifts_count={ open_shifts_count } />,
				},
				{
					id: "profile",
					label: t("views.clients.show.tabs.profile"),
					panel: <Profile client={ client } regional_center_options={ regional_center_options } />,
				},
				{ id: "contacts", label: t("views.clients.show.tabs.contacts"), panel: <Contacts client={ client } /> },
				{
					id: "medical",
					label: t("views.clients.show.tabs.medical"),
					defaultSection: "overview",
					sections: [
						{
							id: "overview",
							label: t("views.clients.show.medical.sections.overview"),
							panel: <MedicalOverview client={ client } />,
						},
						{
							id: "medications",
							label: t("views.clients.show.medical.sections.medications"),
							panel: (
								<MedicalMedications
									client={ client }
									medication_access={ medication_access }
									pharmacy_options={ pharmacy_options }
									witness_options={ witness_options }
									step_up={ step_up }
								/>
							),
						},
						...(showMar
							? [
								{
									id: "mar",
									label: t("views.clients.show.medical.sections.mar"),
									panel: <MedicalMar clientSlug={ client.slug } board={ mar_board } canMedPass={ medicationAccess.med_pass } />,
								},
								{
									id: "controlled",
									label: t("views.clients.show.medical.sections.controlled"),
									panel: (
										<ControlledLedger
											clientSlug={ client.slug }
											ledger={ controlled_ledger }
											access={ medicationAccess }
											witnessOptions={ witness_options }
											stepUp={ step_up }
										/>
									),
								},
							]
							: []),
						{
							id: "hospital_visits",
							label: t("views.clients.show.medical.sections.hospital_visits"),
							panel: <MedicalHospitalVisits client={ client } />,
						},
						{
							id: "appointments",
							label: t("views.clients.show.medical.sections.appointments"),
							panel: <MedicalAppointments client={ client } />,
						},
					],
				},
				{
					id: "care",
					label: t("views.clients.show.tabs.care"),
					defaultSection: "details",
					sections: [
						{
							id: "details",
							label: t("views.clients.show.care.sections.details"),
							panel: <Care client={ client } facilitator_options={ facilitator_options } />,
						},
						{
							id: "attendants",
							label: t("views.clients.show.care.sections.attendants"),
							panel: <Attendants client={ client } />,
						},
						{
							id: "health_passport",
							label: t("views.clients.show.care.sections.health_passport"),
							panel: <HealthPassport client={ client } matching_tag_options={ matching_tag_options } />,
						},
						{
							id: "emergency",
							label: t("views.clients.show.care.sections.emergency"),
							panel: <Emergency client={ client } />,
						},
						{
							id: "isp",
							label: t("views.clients.show.care.sections.isp"),
							panel: <Isp client={ client } isp_template_options={ isp_template_options } />,
						},
						{
							id: "service_planning",
							label: t("views.clients.show.care.sections.service_planning"),
							panel: <ServicePlanning client={ client } />,
						},
					],
				},
				...(showCompliance
					? [{ id: "compliance", label: t("views.clients.show.tabs.compliance"), panel: <Compliance client={ client } /> }]
					: []),
				{
					id: "trainings",
					label: t("views.clients.show.tabs.trainings"),
					panel: <Trainings client={ client } training_options={ training_options } />,
				},
				{ id: "documents", label: t("views.clients.show.tabs.documents"), panel: <Documents client={ client } /> },
				{ id: "incidents", label: t("views.clients.show.tabs.incidents"), panel: <Incidents client={ client } /> },
				{ id: "templates", label: t("views.clients.show.tabs.templates"), panel: <Templates client={ client } /> },
			] }
		/>
	)
}

export default ShowClient
