import { useTranslation } from "react-i18next"

import { DateTimeFormatter } from "@/components/Formatters"
import { WarningTriangleIcon } from "@/components/Icons"
import { type RequirementFulfillmentsPayload } from "@/domains/Employees/Requirements"
import { MetricLine, MetricTile, RecordRow } from "@/features"

interface NeedsAttentionPanelProps {
	employee: Schema.EmployeesApplicantShow
	requirementFulfillments?: RequirementFulfillmentsPayload
}

function expiresWithinThirtyDays(expiresOn?: string | Date | null) {
	if(!expiresOn) return false
	const expiresAt = new Date(expiresOn)
	const now = new Date()
	const limit = new Date()
	limit.setDate(limit.getDate() + 30)
	return expiresAt >= now && expiresAt <= limit
}

export function NeedsAttentionPanel({
	employee,
	requirementFulfillments,
}: NeedsAttentionPanelProps) {
	const { t } = useTranslation()
	const unmetRequirements = (requirementFulfillments?.requirements ?? [])
		.filter(requirement => requirement.status === "unmet")
	const expiringCredentials = employee.credentials.filter(credential =>
		expiresWithinThirtyDays(credential.expires_on),
	)
	const expiringClearances = employee.clearances.filter(clearance =>
		expiresWithinThirtyDays(clearance.expires_on),
	)
	const openOffer = employee.offers.find(offer =>
		offer.status === "draft" || offer.status === "extended" || offer.status === "negotiating",
	)
	const outcome = employee.current_application_outcome
	const hasAlerts = unmetRequirements.length > 0
		|| expiringCredentials.length > 0
		|| expiringClearances.length > 0
		|| Boolean(outcome)
		|| Boolean(openOffer)

	return (
		<MetricTile
			title={ t("views.applicants.show.overview.needs_attention") }
			tone={ hasAlerts ? "alert" : "default" }
			icon={ <WarningTriangleIcon size={ 16 } /> }
		>
			{ outcome && (
				<>
					<MetricLine
						label={ t("views.applicants.show.overview.application_closed") }
						value={ <DateTimeFormatter>{ outcome.recorded_at }</DateTimeFormatter> }
					/>
					<RecordRow title={ outcome.reason } />
				</>
			) }

			{ openOffer && (
				<>
					<MetricLine
						label={ t("views.applicants.show.overview.open_offer") }
						value={ t(`views.employees.show.hiring.offer_statuses.${openOffer.status}`, {
							defaultValue: openOffer.status,
						}) }
					/>
					{ openOffer.proposed_start_on && (
						<MetricLine
							label={ t("views.applicants.show.overview.proposed_start") }
							value={ <DateTimeFormatter>{ openOffer.proposed_start_on }</DateTimeFormatter> }
						/>
					) }
				</>
			) }

			{ unmetRequirements.map(requirement => (
				<RecordRow
					key={ requirement.requirement_id }
					title={ requirement.name }
					meta={ requirement.scope_label }
				/>
			)) }

			{ expiringCredentials.map(credential => (
				<RecordRow
					key={ credential.id }
					title={ credential.name }
					meta={ credential.expires_on
						? <DateTimeFormatter>{ credential.expires_on }</DateTimeFormatter>
						: undefined }
				/>
			)) }

			{ expiringClearances.map(clearance => (
				<RecordRow
					key={ clearance.id }
					title={ String(clearance.clearance_type) }
					meta={ clearance.expires_on
						? <DateTimeFormatter>{ clearance.expires_on }</DateTimeFormatter>
						: undefined }
				/>
			)) }

			{ !hasAlerts && (
				<MetricLine
					label={ t("views.employees.show.overview.unmet_requirements") }
					value={ t("views.applicants.show.overview.none") }
				/>
			) }
		</MetricTile>
	)
}
