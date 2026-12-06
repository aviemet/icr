import clsx from "clsx"
import { useTranslation } from "react-i18next"

import { Box, Grid, Group } from "@/components"
import { Form, Submit } from "@/components/Form"
import { CalendarIcon, ClientIcon, CoinsIcon, PersonIcon, UserGroupIcon } from "@/components/Icons"
import { DateInput, LanguageInput, Select, Switch, Textarea, TextInput } from "@/components/Inputs"
import { pageChrome } from "@/components/PageChrome"
import { IhssFundingFields } from "@/domains/Clients/Form/IhssFundingFields"
import { ReferralFields } from "@/domains/Clients/Form/ReferralFields"
import { FormBand, FormBandStack } from "@/features"
import { type HTTPVerb } from "@/lib"

export interface ClientFormProps {
	to: string
	method?: HTTPVerb
	client: Schema.ClientsFormData | Schema.ClientsEdit
	regionalCenterOptions?: Schema.RegionalCentersOptions[]
	facilitatorOptions?: Schema.CaseloadsFacilitator[]
}

export function ClientForm({
	method = "post",
	to,
	client,
	regionalCenterOptions = [],
	facilitatorOptions = [],
	...props
}: ClientFormProps) {
	const { t } = useTranslation()
	const isCreate = !client.id
	const facilitatorSelectOptions = facilitatorOptions.map((facilitator) => ({
		value: facilitator.id,
		label: facilitator.name,
	}))

	return (
		<Form
			action={ to }
			method={ method }
			initialData={ {
				client: {
					...client,
					uci_number: client.uci_number ?? "",
					regional_center_id: client.regional_center_id ?? "",
					referred_by_other: client.referred_by_other ?? "",
					medi_cal_number: client.medi_cal_number ?? "",
					ihss_authorized_hours: client.ihss_authorized_hours ?? "",
					ihss_notes: client.ihss_notes ?? "",
					preferred_language: client.preferred_language || "en",
					communication_notes: client.communication_notes ?? "",
				},
				login: {
					manager_id: "",
					login_email: "",
				},
			} }
			{ ...props }
		>
			<FormBandStack>
				<FormBand
					title={ t("views.clients.form.basic_info") }
					description={ t("views.clients.form.basic_info_description") }
					icon={ <PersonIcon size={ 16 } /> }
				>
					<Grid>
						<Grid.Col span={ { xxs: 12, sm: 4 } }>
							<TextInput
								name="client.person.first_name"
								label={ t("views.common.person.first_name") }
								required
							/>
						</Grid.Col>
						<Grid.Col span={ { xxs: 12, sm: 4 } }>
							<TextInput
								name="client.person.middle_name"
								label={ t("views.common.person.middle_name") }
							/>
						</Grid.Col>
						<Grid.Col span={ { xxs: 12, sm: 4 } }>
							<TextInput
								name="client.person.last_name"
								label={ t("views.common.person.last_name") }
								required
							/>
						</Grid.Col>
						<Grid.Col span={ { xxs: 12, sm: 4 } }>
							<TextInput
								name="client.number"
								label={ t("views.clients.form.client_number") }
							/>
						</Grid.Col>
						<Grid.Col span={ 12 }>
							<Grid>
								<Grid.Col span={ { xxs: 12, sm: 4 } }>
									<DateInput
										name="client.person.dob"
										label={ t("views.common.person.dob") }
										required
										clearable={ false }
										defaultLevel="decade"
									/>
								</Grid.Col>
								{ isCreate && (
									<Grid.Col span={ { xxs: 12, sm: 4 } }>
										<TextInput
											name="login.login_email"
											type="email"
											label={ t("views.common.person.login_email") }
											required
										/>
									</Grid.Col>
								) }
							</Grid>
						</Grid.Col>
					</Grid>
				</FormBand>

				<FormBand
					title={ t("views.clients.form.funding") }
					description={ t("views.clients.form.funding_description") }
					icon={ <CoinsIcon size={ 16 } /> }
				>
					<Grid>
						<ReferralFields regionalCenterOptions={ regionalCenterOptions } required />
						<Grid.Col span={ { xxs: 12, sm: 4 } }>
							<TextInput
								name="client.medi_cal_number"
								label={ t("views.clients.form.medi_cal_number") }
							/>
						</Grid.Col>
						<IhssFundingFields />
					</Grid>
				</FormBand>

				<FormBand
					title={ t("views.clients.form.communication") }
					description={ t("views.clients.form.communication_description") }
					icon={ <ClientIcon size={ 16 } /> }
				>
					<Grid>
						<Grid.Col span={ { xxs: 12, sm: 6 } }>
							<LanguageInput
								name="client.preferred_language"
								label={ t("views.common.language.preferred") }
								required
								clearable={ false }
							/>
						</Grid.Col>
						<Grid.Col span={ 12 }>
							<Textarea
								name="client.communication_notes"
								label={ t("views.common.language.communication_notes") }
								minRows={ 2 }
							/>
						</Grid.Col>
					</Grid>
				</FormBand>

				<FormBand
					title={ t("views.clients.form.scheduling") }
					description={ t("views.clients.form.scheduling_description") }
					icon={ <CalendarIcon size={ 16 } /> }
				>
					<Grid>
						<Grid.Col span={ 12 }>
							<Switch
								name="client.requires_24_hour_coverage"
								label={ t("views.clients.form.requires_24_hour_coverage") }
							/>
						</Grid.Col>
					</Grid>
				</FormBand>

				{ isCreate && (
					<FormBand
						title={ t("views.clients.form.facilitator") }
						description={ t("views.clients.form.facilitator_description") }
						icon={ <UserGroupIcon size={ 16 } /> }
					>
						<Grid>
							<Grid.Col span={ { xxs: 12, sm: 6, md: 4 } }>
								<Select
									name="login.manager_id"
									label={ t("views.clients.form.facilitator") }
									options={ facilitatorSelectOptions }
									searchable
									clearable
								/>
							</Grid.Col>
						</Grid>
					</FormBand>
				) }

				<Box className={ clsx(pageChrome.tintedSurface) }>
					<Group justify="flex-end">
						<Submit>
							{ client.id
								? t("views.clients.form.update")
								: t("views.clients.form.create") }
						</Submit>
					</Group>
				</Box>
			</FormBandStack>
		</Form>
	)
}
