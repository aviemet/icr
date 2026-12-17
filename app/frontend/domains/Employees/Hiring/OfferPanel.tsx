import { useTranslation } from "react-i18next"

import { Badge, Stack, Text } from "@/components"
import { CurrencyFormatter, DateTimeFormatter } from "@/components/Formatters"
import { type EmployeeShowRecord } from "@/domains/Employees/employeeShowRecord"
import {
	CollectionAddModal,
	CollectionPanel,
	DefinitionItem,
	DefinitionList,
	FormBand,
	RecordRow,
} from "@/features"
import { useRecordCanUpdate } from "@/lib/hooks"

import { OfferForm } from "./OfferForm"
import { OfferStatusForm } from "./OfferStatusForm"
import { ProcessOfferForm } from "../StatusChange/ProcessOfferForm"

const OPEN_OFFER_STATUSES = new Set(["draft", "extended", "negotiating"])

export interface OfferPanelProps {
	employee: EmployeeShowRecord
}

export function OfferPanel({ employee }: OfferPanelProps) {
	const { t } = useTranslation()
	const canUpdate = useRecordCanUpdate()
	const openOffer = employee.offers.find(offer => OPEN_OFFER_STATUSES.has(offer.status))
	const pastOffers = [...employee.offers]
		.filter(offer => !OPEN_OFFER_STATUSES.has(offer.status))
		.sort((left, right) => new Date(right.created_at).getTime() - new Date(left.created_at).getTime())

	return (
		<Stack gap="lg">
			<FormBand
				title={ t("views.employees.show.hiring.current_offer") }
				actions={ !openOffer
					? (
						<CollectionAddModal
							canUpdate={ canUpdate }
							label={ t("views.employees.show.hiring.make_offer") }
						>
							<OfferForm employee={ employee } />
						</CollectionAddModal>
					)
					: undefined }
			>
				{ openOffer
					? (
						<>
							<DefinitionList>
								<DefinitionItem
									label={ t("views.employees.show.hiring.fields.job_title") }
									value={ String(openOffer.job_title.name) }
								/>
								<DefinitionItem
									label={ t("views.employees.show.hiring.fields.rate") }
									value={ (
										<>
											<CurrencyFormatter>{ openOffer.rate }</CurrencyFormatter>
											{ ` (${openOffer.period})` }
										</>
									) }
								/>
								<DefinitionItem
									label={ t("views.employees.show.hiring.fields.status") }
									value={ (
										<Badge variant="light" size="sm">
											{ t(`views.employees.show.hiring.offer_statuses.${openOffer.status}`) }
										</Badge>
									) }
								/>
								<DefinitionItem
									label={ t("views.employees.show.hiring.proposed_start") }
									value={ openOffer.proposed_start_on
										? <DateTimeFormatter>{ openOffer.proposed_start_on }</DateTimeFormatter>
										: null }
								/>
								{ openOffer.notes && (
									<DefinitionItem
										label={ t("views.employees.show.hiring.fields.notes") }
										value={ openOffer.notes }
										fullWidth
									/>
								) }
							</DefinitionList>
							{ canUpdate && (
								<Stack gap="sm" mt="md">
									<OfferStatusForm employee={ employee } offer={ openOffer } />
									<ProcessOfferForm employee={ employee } offer={ openOffer } />
								</Stack>
							) }
						</>
					)
					: (
						<Text size="sm" c="dimmed">{ t("views.employees.show.hiring.empty_offers") }</Text>
					) }
			</FormBand>

			{ pastOffers.length > 0 && (
				<CollectionPanel
					title={ t("views.employees.show.hiring.past_offers") }
					count={ pastOffers.length }
					emptyLabel={ t("views.employees.show.hiring.empty_past_offers") }
				>
					{ pastOffers.map(offer => (
						<RecordRow
							key={ offer.id }
							title={ (
								<>
									{ `${String(offer.job_title.name)} - ` }
									<CurrencyFormatter>{ offer.rate }</CurrencyFormatter>
									{ ` (${offer.period})` }
								</>
							) }
							meta={ (
								<span>
									<Badge variant="light" size="sm">
										{ t(`views.employees.show.hiring.offer_statuses.${offer.status}`) }
									</Badge>
									{ offer.proposed_start_on && (
										<>
											{ " " }
											{ t("views.employees.show.hiring.proposed_start") }:{ " " }
											<DateTimeFormatter>{ offer.proposed_start_on }</DateTimeFormatter>
										</>
									) }
								</span>
							) }
						/>
					)) }
				</CollectionPanel>
			) }
		</Stack>
	)
}
