import { useTranslation } from "react-i18next"

import { Box, Link, Presence, Section, Text, Title } from "@/components"
import { AddressFormatter, DateTimeFormatter, EmailFormatter, PhoneFormatter } from "@/components/Formatters"
import { DownloadIcon } from "@/components/Icons"
import { isPendingTermination } from "@/domains/Employees/PendingTermination/isPendingTermination"
import {
	BoardActionGrid,
	BoardActionTile,
	DefinitionItem,
	DefinitionList,
	SummaryLeftColumn,
	SummaryReadout,
	SummaryReadoutBlock,
	SummaryReadoutRow,
	SummarySplit,
	TeamMemberList,
	TeamMemberRow,
} from "@/features"
import { attendantColor } from "@/features/CalendarSchedule"
import * as boardPrimitives from "@/features/RecordShow/BoardPrimitives.css"
import { formatter, primaryRecord, Routes } from "@/lib"
import { languageLabel } from "@/lib/languages"

import { CustomLinks } from "./CustomLinks"
import * as classes from "./Overview.css"

function lastDayBadge(
	employee: { status?: string, inactive_at?: Date | string | null },
	formatLastDay: (date: string) => string,
) {
	if(!isPendingTermination(employee) || employee.inactive_at === undefined || employee.inactive_at === null) {
		return undefined
	}

	return formatLastDay(formatter.datetime.dateEnglish(employee.inactive_at))
}

interface ClientOverviewProps {
	client: Schema.ClientsShow
	canViewOpenShifts?: boolean
	openShiftsCount?: number
}

export function ClientOverview({
	client,
	canViewOpenShifts = false,
	openShiftsCount = 0,
}: ClientOverviewProps) {
	const { t } = useTranslation()
	const formatLastDay = (date: string) => t("views.clients.show.overview.last_day", { date })
	const clientPath = Routes.client(client.slug)
	const contactsHref = `${clientPath}?tab=contacts`
	const medicalHref = `${clientPath}?tab=medical`
	const medicationsHref = `${clientPath}?tab=medical&section=medications`
	const incidentsHref = `${clientPath}?tab=incidents`
	const scheduleHref = Routes.scheduleClient(client.slug)
	const contact = client.person?.contact
	const primaryAddress = contact?.addresses?.find(address => address.id === contact.primary_address_id)
		?? contact?.addresses?.[0]
	const phones = contact?.phones ?? []
	const emails = contact?.emails ?? []
	const authorizedHours = formatter.number.finite(client.ihss_authorized_hours)
	const supportContacts = [...(client.support_contacts ?? [])].sort((left, right) => {
		if(left.is_emergency !== right.is_emergency) {
			return left.is_emergency ? -1 : 1
		}

		return left.priority - right.priority
	})

	return (
		<Box className={ boardPrimitives.board }>
			<SummarySplit>
				<SummaryLeftColumn>
					<Section variant="panel" className={ boardPrimitives.panel }>
						<Title order={ 4 }>{ t("views.clients.show.overview.identity") }</Title>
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
								label={ t("views.clients.show.overview.client_number") }
								value={ client.number }
							/>
							<DefinitionItem
								label={ t("views.common.language.preferred") }
								value={ languageLabel(client.preferred_language) }
							/>
							<DefinitionItem
								label={ t("views.clients.show.overview.preferred_hospital") }
								value={ client.preferred_hospital }
							/>
							{ client.household && (
								<DefinitionItem
									label={ t("views.clients.show.overview.household") }
									value={ (
										<Link href={ Routes.household(client.household.slug) }>
											{ client.household.name }
										</Link>
									) }
								/>
							) }
							<DefinitionItem
								label={ t("views.common.language.communication_notes") }
								value={ client.communication_notes }
								fullWidth
							/>
						</DefinitionList>
					</Section>

					<Section variant="panel" className={ boardPrimitives.panel }>
						<Title order={ 4 }>{ t("views.clients.show.overview.contact") }</Title>
						<Box className={ classes.contactGroups }>
							<DefinitionList className={ classes.contactGroup }>
								<DefinitionItem
									label={ t("views.common.contact.address") }
									value={ primaryAddress
										? <AddressFormatter address={ primaryAddress } link />
										: null }
								/>
							</DefinitionList>
							<DefinitionList className={ classes.contactGroup }>
								{ phones.length === 0
									? (
										<DefinitionItem
											label={ t("views.common.contact.phone") }
											value={ null }
										/>
									)
									: phones.map(phone => (
										<DefinitionItem
											key={ phone.id }
											label={ phone.name || phone.category?.name || t("views.common.contact.phone") }
											value={ <PhoneFormatter>{ phone.number }</PhoneFormatter> }
										/>
									)) }
							</DefinitionList>
							<DefinitionList className={ classes.contactGroup }>
								{ emails.length === 0
									? (
										<DefinitionItem
											label={ t("views.common.contact.email") }
											value={ null }
										/>
									)
									: emails.map(email => (
										<DefinitionItem
											key={ email.id }
											label={ email.name || email.category?.name || t("views.common.contact.email") }
											value={ <EmailFormatter>{ email.email }</EmailFormatter> }
										/>
									)) }
							</DefinitionList>
						</Box>
					</Section>

					<Section variant="panel" className={ boardPrimitives.panel }>
						<Title order={ 4 }>{ t("views.clients.show.overview.care_team") }</Title>
						<Box className={ classes.panelStack }>
							{ client.current_attendants.length === 0
								? (
									<Text size="sm" c="dimmed">{ t("views.clients.show.overview.none") }</Text>
								)
								: (
									<TeamMemberList className={ classes.flowList }>
										{ client.current_attendants.map(attendant => (
											<TeamMemberRow
												key={ attendant.id }
												name={ attendant.person.name }
												role={ t("views.clients.show.overview.attendants") }
												avatarColor={ attendantColor(client, attendant) ?? "gray" }
												href={ Routes.employee(attendant.slug) }
												badges={ [
													lastDayBadge(attendant, formatLastDay),
												].filter(
													(badge): badge is string => badge !== undefined,
												) }
											/>
										)) }
									</TeamMemberList>
								) }

							<SummaryReadoutBlock heading={ t("views.clients.show.overview.manager") }>
								{ client.current_manager
									? (
										<SummaryReadoutRow
											label={ (
												<Link href={ Routes.employee(client.current_manager.slug) }>
													{ client.current_manager.person.name }
												</Link>
											) }
											value={ lastDayBadge(client.current_manager, formatLastDay)
												?? <Presence>{ null }</Presence> }
										/>
									)
									: (
										<Text size="sm" c="dimmed">
											{ t("views.clients.show.care.empty_facilitator") }
										</Text>
									) }
							</SummaryReadoutBlock>

							<SummaryReadoutBlock heading={ t("views.clients.show.care.natural_support") }>
								{ supportContacts.length === 0
									? (
										<Text size="sm" c="dimmed">
											{ t("views.clients.show.care.empty_natural_support") }
										</Text>
									)
									: supportContacts.map(supportContact => {
										const supportContactInfo = supportContact.person?.contact
										const supportPhone = primaryRecord(
											supportContactInfo?.phones ?? [],
											supportContactInfo?.primary_phone_id,
										)

										return (
											<SummaryReadoutRow
												key={ supportContact.id }
												label={ (
													<span className={ classes.supportContactName }>
														<Link href={ Routes.clientSupportContact(client.slug, supportContact.id) }>
															{ supportContact.name }
														</Link>
														{ supportPhone && (
															<span className={ classes.supportContactPhone }>
																<PhoneFormatter>{ supportPhone.number }</PhoneFormatter>
															</span>
														) }
													</span>
												) }
												value={ t(`views.clients.show.contacts.relationships.${supportContact.relationship}`) }
												alert={ supportContact.is_emergency }
											/>
										)
									}) }
							</SummaryReadoutBlock>
						</Box>
					</Section>
				</SummaryLeftColumn>

				<Section variant="panel" className={ boardPrimitives.panel }>
					<SummaryReadout>
						<Title order={ 4 }>{ t("views.clients.show.overview.funding") }</Title>

						<SummaryReadoutBlock heading={ t("views.clients.show.overview.california") }>
							<SummaryReadoutRow
								label={ t("views.clients.show.overview.uci") }
								value={ <Presence>{ client.uci_number }</Presence> }
							/>
							<SummaryReadoutRow
								label={ t("views.clients.show.overview.medi_cal") }
								value={ <Presence>{ client.medi_cal_number }</Presence> }
							/>
							<SummaryReadoutRow
								label={ t("views.clients.show.overview.regional_center") }
								value={ <Presence>{ client.referral_label }</Presence> }
							/>
							<SummaryReadoutRow
								label={ t("views.clients.show.overview.ipp_start") }
								value={ client.ipp_starts_on
									? <DateTimeFormatter>{ client.ipp_starts_on }</DateTimeFormatter>
									: <Presence>{ null }</Presence> }
							/>
							<SummaryReadoutRow
								label={ t("views.clients.show.overview.ipp_end") }
								value={ client.ipp_ends_on
									? <DateTimeFormatter>{ client.ipp_ends_on }</DateTimeFormatter>
									: <Presence>{ null }</Presence> }
							/>
							<SummaryReadoutRow
								label={ t("views.clients.show.overview.ipp_review") }
								value={ client.ipp_review_on
									? <DateTimeFormatter>{ client.ipp_review_on }</DateTimeFormatter>
									: <Presence>{ null }</Presence> }
							/>
						</SummaryReadoutBlock>

						<SummaryReadoutBlock heading={ t("views.clients.show.overview.ihss") }>
							<SummaryReadoutRow
								label={ t("views.clients.show.overview.ihss_authorized_hours") }
								value={ authorizedHours === null
									? <Presence>{ null }</Presence>
									: formatter.number.decimal(authorizedHours, 2) }
							/>
							<SummaryReadoutRow
								label={ t("views.clients.show.overview.ihss_share_of_cost") }
								value={ <Presence>{ client.ihss_share_of_cost }</Presence> }
							/>
							{ client.ihss_notes && (
								<SummaryReadoutRow
									label={ t("views.clients.show.overview.ihss_notes") }
									value={ client.ihss_notes }
								/>
							) }
						</SummaryReadoutBlock>

						<SummaryReadoutBlock heading={ t("views.clients.show.overview.coverage_health") }>
							<SummaryReadoutRow
								label={ t("views.clients.show.overview.coverage_24") }
								value={ client.requires_24_hour_coverage
									? t("views.clients.show.profile.coverage_required")
									: t("views.clients.show.profile.coverage_not_required") }
							/>
							<SummaryReadoutRow
								label={ t("views.clients.show.overview.active_meds") }
								href={ medicationsHref }
								value={ client.active_prescriptions_count }
							/>
							<SummaryReadoutRow
								label={ t("views.clients.show.overview.allergies") }
								href={ medicalHref }
								value={ client.active_allergies_count }
								alert={ client.active_allergies_count > 0 }
							/>
							<SummaryReadoutRow
								label={ t("views.clients.show.overview.incidents") }
								href={ incidentsHref }
								value={ client.incident_reports_count }
								alert={ client.incident_reports_count > 0 }
							/>
							<SummaryReadoutRow
								label={ t("views.clients.show.overview.emergency_contacts") }
								href={ contactsHref }
								value={ client.emergency_contacts_count }
							/>
							{ canViewOpenShifts && (
								<SummaryReadoutRow
									label={ t("views.clients.show.overview.open_shifts") }
									href={ scheduleHref }
									value={ openShiftsCount }
									alert={ openShiftsCount > 0 }
								/>
							) }
						</SummaryReadoutBlock>

						<SummaryReadoutBlock heading={ t("views.clients.show.overview.quick_links") }>
							<BoardActionGrid>
								<BoardActionTile
									href={ Routes.faceSheetClient(client.slug) }
									title={ t("views.clients.show.overview.face_sheet") }
									hint={ t("views.clients.show.overview.face_sheet_hint") }
									icon={ <DownloadIcon size={ 14 } /> }
									external
								/>
								<BoardActionTile
									href={ Routes.emergencyPlanPdfClient(client.slug) }
									title={ t("views.clients.show.overview.emergency_plan") }
									hint={ t("views.clients.show.overview.emergency_plan_hint") }
									icon={ <DownloadIcon size={ 14 } /> }
									external
								/>
								<BoardActionTile
									href={ Routes.healthPassportPdfClient(client.slug) }
									title={ t("views.clients.show.overview.health_passport") }
									hint={ t("views.clients.show.overview.health_passport_hint") }
									icon={ <DownloadIcon size={ 14 } /> }
									external
								/>
								<BoardActionTile
									href={ Routes.emergencyPlanCardClient(client.slug) }
									title={ t("views.clients.show.overview.emergency_plan_card") }
									hint={ t("views.clients.show.overview.emergency_plan_card_hint") }
									icon={ <DownloadIcon size={ 14 } /> }
									external
								/>
							</BoardActionGrid>
							<CustomLinks client={ client } />
						</SummaryReadoutBlock>
					</SummaryReadout>
				</Section>
			</SummarySplit>
		</Box>
	)
}
