import { router } from "@inertiajs/react"
import { useModals } from "@mantine/modals"
import { useTranslation } from "react-i18next"

import { Button, Text } from "@/components"
import { EditButton } from "@/components/Button"
import { IncidentReportShow } from "@/domains/IncidentReports/Show"
import { SirExportLinks } from "@/domains/IncidentReports/SirExportLinks"
import { RecordFormPage, confirmBusyAction } from "@/features"
import { useOperationsCrumb } from "@/layouts/OperationsLayout/useOperationsCrumb"
import { Routes, withLayout } from "@/lib"

interface ShowIncidentReportProps {
	incident_report: Schema.IncidentReportsShow
	can_finalize: boolean
	can_escalate_to_sir: boolean
}

const ShowIncidentReport = ({ incident_report, can_finalize, can_escalate_to_sir }: ShowIncidentReportProps) => {
	const { t } = useTranslation()
	const operationsCrumb = useOperationsCrumb()
	const modals = useModals()
	const title = t("views.incident_reports.show.title")
	const finalized = Boolean(incident_report.finalized_at)

	const handleFinalize = () => {
		confirmBusyAction({
			modals,
			title: t("views.incident_reports.show.finalize_confirm_title"),
			children: (
				<Text size="sm">
					{ t("views.incident_reports.show.finalize_confirm_body") }
				</Text>
			),
			confirmLabel: t("views.incident_reports.show.finalize_confirm"),
			cancelLabel: t("views.incident_reports.show.finalize_cancel"),
			confirmColor: "blue",
			run: async () => {
				router.post(Routes.finalizeIncidentReport(incident_report.id))
			},
		})
	}

	const handleEscalateToSir = () => {
		confirmBusyAction({
			modals,
			title: t("views.incident_reports.show.escalate_confirm_title"),
			children: (
				<Text size="sm">
					{ t("views.incident_reports.show.escalate_confirm_body") }
				</Text>
			),
			confirmLabel: t("views.incident_reports.show.escalate_confirm"),
			cancelLabel: t("views.incident_reports.show.escalate_cancel"),
			confirmColor: "orange",
			run: async () => {
				router.post(Routes.escalateToSirIncidentReport(incident_report.id))
			},
		})
	}

	return (
		<RecordFormPage
			title={ title }
			breadcrumbs={ [
				operationsCrumb,
				{ title: t("views.incident_reports.index.title"), href: Routes.incidentReports() },
				{ title },
			] }
			actions={ (
				<>
					{ incident_report.report_type !== "fir" && (
						<SirExportLinks exports={ incident_report.sir_exports ?? [] } />
					) }
					{ can_escalate_to_sir && (
						<Button variant="light" color="orange" onClick={ handleEscalateToSir }>
							{ t("views.incident_reports.show.escalate_to_sir") }
						</Button>
					) }
					{ can_finalize && (
						<Button onClick={ handleFinalize }>
							{ t("views.incident_reports.show.finalize") }
						</Button>
					) }
					{ !finalized && (
						<EditButton
							href={ Routes.editIncidentReport(incident_report.id) }
							label={ title }
						/>
					) }
				</>
			) }
		>
			<IncidentReportShow incident_report={ incident_report } />
		</RecordFormPage>
	)
}

export default withLayout(ShowIncidentReport, "operations")
