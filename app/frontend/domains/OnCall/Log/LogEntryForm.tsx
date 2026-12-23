import clsx from "clsx"
import { useTranslation } from "react-i18next"

import { Box, Grid, Group } from "@/components"
import { Form, Submit } from "@/components/Form"
import { DateTimeInput, RichText } from "@/components/Inputs"
import { pageChrome } from "@/components/PageChrome"
import { FormBand, FormBandStack } from "@/features"
import { type HTTPVerb } from "@/lib"

import { CallerFields, type CallerEmployeeGroup } from "./CallerFields"
import { ClientFacilitatorField, type LogEntryClientOption } from "./ClientFacilitatorField"

type LogEntryFormData = {
	log_entry: {
		occurred_at: string
		caller_name: string
		caller_employee_id: string
		client_ids: string[]
		summary: string
		action_taken: string
	}
}

export interface LogEntryFormProps {
	to: string
	method: HTTPVerb
	logEntry?: Schema.OnCallLogEntry
	callerEmployeeGroups?: CallerEmployeeGroup[]
	clientOptions?: LogEntryClientOption[]
}

export function LogEntryForm({
	to,
	method,
	logEntry,
	callerEmployeeGroups = [],
	clientOptions = [],
}: LogEntryFormProps) {
	const { t } = useTranslation()
	const defaultOccurredAt = logEntry?.occurred_at ?? new Date().toISOString()
	const bandTitle = logEntry
		? t("views.on_call.log.show.entry_band_title")
		: t("views.on_call.log.form.details")
	const bandDescription = logEntry
		? t("views.on_call.log.show.entry_band_description")
		: t("views.on_call.log.form.details_description")

	return (
		<Form<LogEntryFormData>
			action={ to }
			method={ method }
			initialData={ {
				log_entry: {
					occurred_at: defaultOccurredAt,
					caller_name: logEntry?.caller_name ?? "",
					caller_employee_id: logEntry?.caller_employee_id ?? "",
					client_ids: logEntry?.client_ids ?? [],
					summary: logEntry?.summary ?? "",
					action_taken: logEntry?.action_taken ?? "",
				},
			} }
		>
			<FormBandStack>
				<FormBand title={ bandTitle } description={ bandDescription }>
					<Grid>
						<Grid.Col span={ 12 }>
							<Box maw={ { base: "100%", sm: "50%" } }>
								<DateTimeInput
									name="log_entry.occurred_at"
									label={ t("views.on_call.log.form.occurred_at") }
									required
								/>
							</Box>
						</Grid.Col>
						<Grid.Col span={ 12 }>
							<Box maw={ { base: "100%", sm: "50%" } }>
								<CallerFields
									groups={ callerEmployeeGroups }
									defaultCallerIsEmployee={ logEntry
										? Boolean(logEntry.caller_employee_id)
										: true }
								/>
							</Box>
						</Grid.Col>
						<Grid.Col span={ 12 }>
							<Box maw={ { base: "100%", sm: "50%" } }>
								<ClientFacilitatorField options={ clientOptions } />
							</Box>
						</Grid.Col>
						<Grid.Col span={ 12 }>
							<RichText
								name="log_entry.summary"
								label={ t("views.on_call.log.form.summary") }
								required
							/>
						</Grid.Col>
						<Grid.Col span={ 12 }>
							<RichText
								name="log_entry.action_taken"
								label={ t("views.on_call.log.form.action_taken") }
							/>
						</Grid.Col>
					</Grid>
				</FormBand>

				<Box className={ clsx(pageChrome.tintedSurface) }>
					<Group justify="flex-end">
						<Submit>
							{ logEntry ? t("views.on_call.log.form.save") : t("views.on_call.log.form.create") }
						</Submit>
					</Group>
				</Box>
			</FormBandStack>
		</Form>
	)
}
