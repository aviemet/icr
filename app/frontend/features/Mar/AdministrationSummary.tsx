import { useTranslation } from "react-i18next"

import { Badge, Group, Stack, Text } from "@/components"
import { useAgencyTime } from "@/lib/hooks"

const OUTCOME_COLORS: Record<Schema.MarAdministration["outcome"], string> = {
	given: "green",
	refused: "orange",
	held: "yellow",
	not_available: "grape",
	client_away: "blue",
}

interface AdministrationSummaryProps {
	administration: Schema.MarAdministrationsPersisted
}

export function AdministrationSummary({ administration }: AdministrationSummaryProps) {
	const { t } = useTranslation()
	const agencyTime = useAgencyTime()
	const voided = Boolean(administration.voided_at)

	return (
		<Stack gap={ 4 } style={ voided ? { opacity: 0.6 } : undefined }>
			<Group gap="xs">
				<Badge size="sm" variant="light" color={ voided ? "gray" : OUTCOME_COLORS[administration.outcome] }>
					{ t(`views.medications.outcomes.${administration.outcome}`) }
				</Badge>
				{ administration.late && <Badge size="sm" variant="light" color="orange">{ t("views.medications.late") }</Badge> }
				{ voided && <Badge size="sm" variant="filled" color="gray">{ t("views.medications.voided") }</Badge> }
				<Text size="sm" td={ voided ? "line-through" : undefined }>
					{ t("views.medications.recorded_by", {
						time: agencyTime.dateTime(administration.occurred_at),
						name: administration.administered_by?.name ?? "",
					}) }
				</Text>
			</Group>
			{ administration.witness && (
				<Text size="xs" c="dimmed">{ t("views.medications.witnessed_by", { name: administration.witness.name }) }</Text>
			) }
			{ administration.prn_reason && (
				<Text size="xs">{ t("views.medications.prn_reason_label", { reason: administration.prn_reason }) }</Text>
			) }
			{ administration.reason && (
				<Text size="xs">{ t("views.medications.reason_label", { reason: administration.reason }) }</Text>
			) }
			{ administration.notes && <Text size="xs" c="dimmed">{ administration.notes }</Text> }
			{ administration.prn_effectiveness && (
				<Text size="xs">
					{ t("views.medications.follow_up_label", {
						effectiveness: t(`views.medications.effectiveness.${administration.prn_effectiveness}`),
						notes: administration.prn_follow_up_notes ?? "",
					}) }
				</Text>
			) }
			{ voided && (
				<Text size="xs" c="red">
					{ t("views.medications.void_label", {
						time: agencyTime.dateTime(administration.voided_at),
						reason: administration.void_reason ?? "",
					}) }
				</Text>
			) }
		</Stack>
	)
}
