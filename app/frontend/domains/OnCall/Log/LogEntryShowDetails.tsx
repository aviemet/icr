import { useTranslation } from "react-i18next"

import { DangerousHtml } from "@/components"
import { DateTimeFormatter } from "@/components/Formatters"
import { plainTextFromHtml } from "@/domains/Trainings/plainTextFromHtml"
import { DefinitionItem, DefinitionList, FormBand, FormBandStack } from "@/features"

interface LogEntryShowDetailsProps {
	logEntry: Schema.OnCallLogEntry
}

function hasRichText(html?: string | null) {
	return plainTextFromHtml(html).length > 0
}

export function LogEntryShowDetails({ logEntry }: LogEntryShowDetailsProps) {
	const { t } = useTranslation()

	return (
		<FormBandStack>
			<FormBand title={ t("views.on_call.log.show.details") }>
				<DefinitionList>
					<DefinitionItem
						label={ t("views.on_call.log.form.occurred_at") }
						value={ <DateTimeFormatter>{ logEntry.occurred_at }</DateTimeFormatter> }
					/>
					<DefinitionItem
						label={ t("views.on_call.log.form.caller_name") }
						value={ logEntry.caller_name }
					/>
					<DefinitionItem
						label={ t("views.on_call.log.columns.holder") }
						value={ logEntry.holder_name }
					/>
					<DefinitionItem
						label={ t("views.on_call.log.columns.clients") }
						value={ logEntry.client_names.length > 0 ? logEntry.client_names.join(", ") : "-" }
					/>
				</DefinitionList>
			</FormBand>

			<FormBand title={ t("views.on_call.log.form.summary") }>
				{ hasRichText(logEntry.summary)
					? <DangerousHtml>{ logEntry.summary }</DangerousHtml>
					: "-" }
			</FormBand>

			<FormBand title={ t("views.on_call.log.form.action_taken") }>
				{ hasRichText(logEntry.action_taken)
					? <DangerousHtml>{ logEntry.action_taken }</DangerousHtml>
					: "-" }
			</FormBand>
		</FormBandStack>
	)
}
