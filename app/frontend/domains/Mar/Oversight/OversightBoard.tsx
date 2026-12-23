import { router } from "@inertiajs/react"
import { Tabs } from "@mantine/core"
import { useTranslation } from "react-i18next"

import { Badge, Group, Stack } from "@/components"
import { MedicationIcon } from "@/components/Icons"
import { Switch } from "@/components/Inputs"
import { RecordFormPage } from "@/features"
import { useOperationsCrumb } from "@/layouts/OperationsLayout/useOperationsCrumb"
import { Routes } from "@/lib"

import { DiscrepancyQueue } from "./DiscrepancyQueue"
import { DoseQueue } from "./DoseQueue"
import { LowSupplyQueue } from "./LowSupplyQueue"
import { OVERSIGHT_TABS, rowsOfKind, type OversightPageProps, type OversightTab } from "./oversight"
import { PrnFollowUpQueue } from "./PrnFollowUpQueue"

const isOversightTab = (value: string | null): value is OversightTab => {
	return OVERSIGHT_TABS.some(tab => tab === value)
}

export function OversightBoard({
	tab,
	counts,
	rows,
	caseload_only,
	can_view_all,
	can_file_incident,
	can_adjust,
	witness_options,
	step_up,
}: OversightPageProps) {
	const { t } = useTranslation()
	const operationsCrumb = useOperationsCrumb()
	const title = t("views.medications.oversight.title")

	const visit = (data: { tab: OversightTab, caseload: boolean }) => {
		router.get(Routes.marOversight(), data, { preserveScroll: true })
	}

	return (
		<RecordFormPage
			title={ title }
			breadcrumbs={ [operationsCrumb, { title, href: Routes.marOversight() }] }
			description={ t("views.medications.oversight.description") }
			icon={ <MedicationIcon size={ 16 } /> }
			actions={ can_view_all && (
				<Switch
					label={ t("views.medications.oversight.caseload_only") }
					checked={ caseload_only }
					onChange={ event => visit({ tab, caseload: event.currentTarget.checked }) }
				/>
			) }
		>
			<Stack gap="md">
				<Tabs
					value={ tab }
					onChange={ value => isOversightTab(value) && visit({ tab: value, caseload: caseload_only }) }
				>
					<Tabs.List>
						{ OVERSIGHT_TABS.map(key => (
							<Tabs.Tab key={ key } value={ key }>
								<Group gap={ 6 } wrap="nowrap">
									{ t(`views.medications.oversight.tabs.${key}`) }
									<Badge size="sm" variant={ counts[key] > 0 ? "filled" : "light" } color={ counts[key] > 0 ? "red" : "gray" }>
										{ counts[key] }
									</Badge>
								</Group>
							</Tabs.Tab>
						)) }
					</Tabs.List>
				</Tabs>

				{ tab === "overdue" && (
					<DoseQueue
						title={ t("views.medications.oversight.tabs.overdue") }
						emptyLabel={ t("views.medications.oversight.empty.overdue") }
						rows={ rowsOfKind(rows, "dose") }
						reviewable={ false }
						canFileIncident={ can_file_incident }
					/>
				) }
				{ tab === "missed" && (
					<DoseQueue
						title={ t("views.medications.oversight.tabs.missed") }
						emptyLabel={ t("views.medications.oversight.empty.missed") }
						rows={ rowsOfKind(rows, "dose") }
						reviewable
						canFileIncident={ can_file_incident }
					/>
				) }
				{ tab === "discrepancies" && (
					<DiscrepancyQueue
						rows={ rowsOfKind(rows, "discrepancy") }
						canAdjust={ can_adjust }
						canFileIncident={ can_file_incident }
						witnessOptions={ witness_options }
						stepUp={ step_up }
					/>
				) }
				{ tab === "prn_follow_ups" && <PrnFollowUpQueue rows={ rowsOfKind(rows, "prn_follow_up") } /> }
				{ tab === "low_supply" && <LowSupplyQueue rows={ rowsOfKind(rows, "low_supply") } /> }
			</Stack>
		</RecordFormPage>
	)
}
