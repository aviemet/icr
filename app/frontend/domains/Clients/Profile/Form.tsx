import { useState } from "react"
import { useTranslation } from "react-i18next"

import { Grid, Group } from "@/components"
import { Form, Submit } from "@/components/Form"
import { DateTimeFormatter } from "@/components/Formatters"
import { DateInput, LanguageInput, NumberInput, Switch, Textarea, TextInput } from "@/components/Inputs"
import { ReferralFields } from "@/domains/Clients/Form/ReferralFields"
import {
	DefinitionItem,
	DefinitionList,
	FormBandStack,
	ShowEditPanel,
} from "@/features"
import { Routes } from "@/lib"
import { useRecordCanUpdate } from "@/lib/hooks"
import { languageLabel } from "@/lib/languages"

type ProfilePanelId =
	"basic_info" |
	"california" |
	"ihss" |
	"scheduling" |
	"communication" |
	"life_details"

interface ClientProfileFormProps {
	client: Schema.ClientsShow
	regionalCenterOptions?: Schema.RegionalCentersOptions[]
}

export function ClientProfileForm({
	client,
	regionalCenterOptions = [],
}: ClientProfileFormProps) {
	const { t } = useTranslation()
	const canUpdate = useRecordCanUpdate()
	const lifeDetail = client.life_detail
	const [editingPanel, setEditingPanel] = useState<ProfilePanelId | null>(null)
	const profilePath = Routes.client(client.slug)
	const saveLabel = t("views.clients.show.profile.save")
	const closePanel = () => setEditingPanel(null)

	return (
		<FormBandStack>
			<ShowEditPanel
				title={ t("views.clients.show.profile.basic_info") }
				canUpdate={ canUpdate }
				editing={ editingPanel === "basic_info" }
				onEdit={ () => setEditingPanel("basic_info") }
				onCancel={ closePanel }
				view={ (
					<DefinitionList>
						<DefinitionItem
							label={ t("views.common.person.first_name") }
							value={ client.person.first_name }
						/>
						<DefinitionItem
							label={ t("views.common.person.middle_name") }
							value={ client.person.middle_name }
						/>
						<DefinitionItem
							label={ t("views.common.person.last_name") }
							value={ client.person.last_name }
						/>
						<DefinitionItem
							label={ t("views.common.person.nick_name") }
							value={ client.person.nick_name }
						/>
						<DefinitionItem
							label={ t("views.common.person.dob") }
							value={ client.person.dob
								? <DateTimeFormatter>{ client.person.dob }</DateTimeFormatter>
								: null }
						/>
						<DefinitionItem
							label={ t("views.clients.show.profile.fields.client_number") }
							value={ client.number }
						/>
					</DefinitionList>
				) }
				edit={ (
					<Form
						action={ profilePath }
						method="put"
						onSuccess={ closePanel }
						initialData={ {
							tab: "profile",
							client: {
								number: client.number ?? "",
								person: {
									id: client.person.id,
									first_name: client.person.first_name,
									middle_name: client.person.middle_name ?? "",
									last_name: client.person.last_name,
									nick_name: client.person.nick_name ?? "",
									dob: client.person.dob ?? "",
								},
							},
						} }
					>
						<Grid>
							<Grid.Col span={ { xxs: 12, sm: 4 } }>
								<TextInput
									name="client.person.first_name"
									label={ t("views.common.person.first_name") }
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
								/>
							</Grid.Col>
							<Grid.Col span={ { xxs: 12, sm: 4 } }>
								<TextInput
									name="client.person.nick_name"
									label={ t("views.common.person.nick_name") }
								/>
							</Grid.Col>
							<Grid.Col span={ { xxs: 12, sm: 4 } }>
								<DateInput
									name="client.person.dob"
									label={ t("views.common.person.dob") }
								/>
							</Grid.Col>
							<Grid.Col span={ { xxs: 12, sm: 4 } }>
								<TextInput
									name="client.number"
									label={ t("views.clients.show.profile.fields.client_number") }
								/>
							</Grid.Col>
						</Grid>
						<Group justify="flex-end" mt="md">
							<Submit>{ saveLabel }</Submit>
						</Group>
					</Form>
				) }
			/>

			<ShowEditPanel
				title={ t("views.clients.show.profile.california") }
				canUpdate={ canUpdate }
				editing={ editingPanel === "california" }
				onEdit={ () => setEditingPanel("california") }
				onCancel={ closePanel }
				view={ (
					<DefinitionList>
						<DefinitionItem
							label={ t("views.clients.show.profile.fields.uci_number") }
							value={ client.uci_number }
						/>
						<DefinitionItem
							label={ t("views.clients.show.profile.fields.referral") }
							value={ client.referral_label }
						/>
						<DefinitionItem
							label={ t("views.clients.show.profile.fields.medi_cal_number") }
							value={ client.medi_cal_number }
						/>
						<DefinitionItem
							label={ t("views.clients.show.profile.fields.ipp_start") }
							value={ client.ipp_starts_on
								? <DateTimeFormatter>{ client.ipp_starts_on }</DateTimeFormatter>
								: null }
						/>
						<DefinitionItem
							label={ t("views.clients.show.profile.fields.ipp_end") }
							value={ client.ipp_ends_on
								? <DateTimeFormatter>{ client.ipp_ends_on }</DateTimeFormatter>
								: null }
						/>
						<DefinitionItem
							label={ t("views.clients.show.profile.fields.ipp_review") }
							value={ client.ipp_review_on
								? <DateTimeFormatter>{ client.ipp_review_on }</DateTimeFormatter>
								: null }
						/>
					</DefinitionList>
				) }
				edit={ (
					<Form
						action={ profilePath }
						method="put"
						onSuccess={ closePanel }
						initialData={ {
							tab: "profile",
							client: {
								uci_number: client.uci_number ?? "",
								regional_center_id: client.regional_center_id ?? "",
								referred_by_other: client.referred_by_other ?? "",
								medi_cal_number: client.medi_cal_number ?? "",
								ipp_starts_on: client.ipp_starts_on ?? "",
								ipp_ends_on: client.ipp_ends_on ?? "",
								ipp_review_on: client.ipp_review_on ?? "",
							},
						} }
					>
						<Grid>
							<ReferralFields regionalCenterOptions={ regionalCenterOptions } />
							<Grid.Col span={ { xxs: 12, sm: 4 } }>
								<TextInput
									name="client.medi_cal_number"
									label={ t("views.clients.show.profile.fields.medi_cal_number") }
								/>
							</Grid.Col>
							<Grid.Col span={ { xxs: 12, sm: 4 } }>
								<DateInput
									name="client.ipp_starts_on"
									label={ t("views.clients.show.profile.fields.ipp_start") }
								/>
							</Grid.Col>
							<Grid.Col span={ { xxs: 12, sm: 4 } }>
								<DateInput
									name="client.ipp_ends_on"
									label={ t("views.clients.show.profile.fields.ipp_end") }
								/>
							</Grid.Col>
							<Grid.Col span={ { xxs: 12, sm: 4 } }>
								<DateInput
									name="client.ipp_review_on"
									label={ t("views.clients.show.profile.fields.ipp_review") }
								/>
							</Grid.Col>
						</Grid>
						<Group justify="flex-end" mt="md">
							<Submit>{ saveLabel }</Submit>
						</Group>
					</Form>
				) }
			/>

			<ShowEditPanel
				title={ t("views.clients.show.profile.ihss") }
				canUpdate={ canUpdate }
				editing={ editingPanel === "ihss" }
				onEdit={ () => setEditingPanel("ihss") }
				onCancel={ closePanel }
				view={ (
					<DefinitionList>
						<DefinitionItem
							label={ t("views.clients.show.profile.fields.ihss_authorized_hours") }
							value={ client.ihss_authorized_hours }
						/>
						<DefinitionItem
							label={ t("views.clients.show.profile.fields.ihss_notes") }
							value={ client.ihss_notes }
							fullWidth
						/>
					</DefinitionList>
				) }
				edit={ (
					<Form
						action={ profilePath }
						method="put"
						onSuccess={ closePanel }
						initialData={ {
							tab: "profile",
							client: {
								ihss_authorized_hours: client.ihss_authorized_hours ?? "",
								ihss_notes: client.ihss_notes ?? "",
							},
						} }
					>
						<Grid>
							<Grid.Col span={ { xxs: 12, sm: 4 } }>
								<NumberInput
									name="client.ihss_authorized_hours"
									label={ t("views.clients.show.profile.fields.ihss_authorized_hours") }
									decimalScale={ 2 }
								/>
							</Grid.Col>
							<Grid.Col span={ 12 }>
								<Textarea
									name="client.ihss_notes"
									label={ t("views.clients.show.profile.fields.ihss_notes") }
									minRows={ 2 }
								/>
							</Grid.Col>
						</Grid>
						<Group justify="flex-end" mt="md">
							<Submit>{ saveLabel }</Submit>
						</Group>
					</Form>
				) }
			/>

			<ShowEditPanel
				title={ t("views.clients.show.profile.scheduling") }
				canUpdate={ canUpdate }
				editing={ editingPanel === "scheduling" }
				onEdit={ () => setEditingPanel("scheduling") }
				onCancel={ closePanel }
				view={ (
					<DefinitionList>
						<DefinitionItem
							label={ t("views.clients.show.profile.fields.requires_24_hour_coverage") }
							value={ client.requires_24_hour_coverage
								? t("views.clients.show.profile.coverage_required")
								: t("views.clients.show.profile.coverage_not_required") }
						/>
					</DefinitionList>
				) }
				edit={ (
					<Form
						action={ profilePath }
						method="put"
						onSuccess={ closePanel }
						initialData={ {
							tab: "profile",
							client: {
								requires_24_hour_coverage: client.requires_24_hour_coverage,
							},
						} }
					>
						<Grid>
							<Grid.Col span={ 12 }>
								<Switch
									name="client.requires_24_hour_coverage"
									label={ t("views.clients.show.profile.fields.requires_24_hour_coverage") }
								/>
							</Grid.Col>
						</Grid>
						<Group justify="flex-end" mt="md">
							<Submit>{ saveLabel }</Submit>
						</Group>
					</Form>
				) }
			/>

			<ShowEditPanel
				title={ t("views.clients.show.profile.communication") }
				canUpdate={ canUpdate }
				editing={ editingPanel === "communication" }
				onEdit={ () => setEditingPanel("communication") }
				onCancel={ closePanel }
				view={ (
					<DefinitionList>
						<DefinitionItem
							label={ t("views.common.language.preferred") }
							value={ languageLabel(client.preferred_language) }
						/>
						<DefinitionItem
							label={ t("views.clients.show.profile.fields.preferred_hospital") }
							value={ client.preferred_hospital }
						/>
						<DefinitionItem
							label={ t("views.common.language.communication_notes") }
							value={ client.communication_notes }
							fullWidth
						/>
					</DefinitionList>
				) }
				edit={ (
					<Form
						action={ profilePath }
						method="put"
						onSuccess={ closePanel }
						initialData={ {
							tab: "profile",
							client: {
								preferred_hospital: client.preferred_hospital ?? "",
								preferred_language: client.preferred_language ?? "",
								communication_notes: client.communication_notes ?? "",
							},
						} }
					>
						<Grid>
							<Grid.Col span={ { xxs: 12, sm: 6 } }>
								<LanguageInput
									name="client.preferred_language"
									label={ t("views.common.language.preferred") }
								/>
							</Grid.Col>
							<Grid.Col span={ { xxs: 12, sm: 6 } }>
								<TextInput
									name="client.preferred_hospital"
									label={ t("views.clients.show.profile.fields.preferred_hospital") }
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
						<Group justify="flex-end" mt="md">
							<Submit>{ saveLabel }</Submit>
						</Group>
					</Form>
				) }
			/>

			<ShowEditPanel
				title={ t("views.clients.show.profile.life_details") }
				canUpdate={ canUpdate }
				editing={ editingPanel === "life_details" }
				onEdit={ () => setEditingPanel("life_details") }
				onCancel={ closePanel }
				view={ (
					<DefinitionList>
						<DefinitionItem
							label={ t("views.clients.show.profile.fields.adls") }
							value={ lifeDetail?.adls }
							fullWidth
						/>
						<DefinitionItem
							label={ t("views.clients.show.profile.fields.adaptive_supports") }
							value={ lifeDetail?.adaptive_supports }
							fullWidth
						/>
						<DefinitionItem
							label={ t("views.clients.show.profile.fields.behavior_supports") }
							value={ lifeDetail?.behavior_supports }
							fullWidth
						/>
						<DefinitionItem
							label={ t("views.clients.show.profile.fields.routines") }
							value={ lifeDetail?.routines }
							fullWidth
						/>
						<DefinitionItem
							label={ t("views.clients.show.profile.fields.risk_flags") }
							value={ lifeDetail?.risk_flags }
							fullWidth
						/>
					</DefinitionList>
				) }
				edit={ (
					<Form
						action={ profilePath }
						method="put"
						onSuccess={ closePanel }
						initialData={ {
							tab: "profile",
							client: {
								life_detail: {
									id: lifeDetail?.id,
									adls: lifeDetail?.adls ?? "",
									adaptive_supports: lifeDetail?.adaptive_supports ?? "",
									behavior_supports: lifeDetail?.behavior_supports ?? "",
									routines: lifeDetail?.routines ?? "",
									risk_flags: lifeDetail?.risk_flags ?? "",
								},
							},
						} }
					>
						<Grid>
							<Grid.Col span={ 12 }>
								<Textarea
									name="client.life_detail.adls"
									label={ t("views.clients.show.profile.fields.adls") }
									minRows={ 2 }
								/>
							</Grid.Col>
							<Grid.Col span={ 12 }>
								<Textarea
									name="client.life_detail.adaptive_supports"
									label={ t("views.clients.show.profile.fields.adaptive_supports") }
									minRows={ 2 }
								/>
							</Grid.Col>
							<Grid.Col span={ 12 }>
								<Textarea
									name="client.life_detail.behavior_supports"
									label={ t("views.clients.show.profile.fields.behavior_supports") }
									minRows={ 2 }
								/>
							</Grid.Col>
							<Grid.Col span={ 12 }>
								<Textarea
									name="client.life_detail.routines"
									label={ t("views.clients.show.profile.fields.routines") }
									minRows={ 2 }
								/>
							</Grid.Col>
							<Grid.Col span={ 12 }>
								<Textarea
									name="client.life_detail.risk_flags"
									label={ t("views.clients.show.profile.fields.risk_flags") }
									minRows={ 2 }
								/>
							</Grid.Col>
						</Grid>
						<Group justify="flex-end" mt="md">
							<Submit>{ saveLabel }</Submit>
						</Group>
					</Form>
				) }
			/>
		</FormBandStack>
	)
}
