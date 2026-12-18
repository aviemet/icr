import { router } from "@inertiajs/react"
import { useModals } from "@mantine/modals"
import { useTranslation } from "react-i18next"

import { Button, Text } from "@/components"
import { EditButton } from "@/components/Button"
import { IncidentReportShow } from "@/domains/IncidentReports/Show"
import { SirExportLinks } from "@/domains/IncidentReports/SirExportLinks"
import { RecordFormPage, confirmBusyAction } from "@/features"
import { Routes } from "@/lib"

interface ShowIncidentReportProps {
	incident_report: Schema.IncidentReportsShow
	can_finalize: boolean
}

const ShowIncidentReport = ({ incident_report, can_finalize }: ShowIncidentReportProps) => {
	const { t } = useTranslation()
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

	return (
		<RecordFormPage
			title={ title }
			breadcrumbs={ [
				{ title: t("views.incident_reports.index.title"), href: Routes.incidentReports() },
				{ title },
			] }
			actions={ (
				<>
					<SirExportLinks exports={ incident_report.sir_exports ?? [] } />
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

export default ShowIncidentReport
