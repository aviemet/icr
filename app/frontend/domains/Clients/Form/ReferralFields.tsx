import { Select as MantineSelect } from "@mantine/core"
import { useState } from "react"
import { useTranslation } from "react-i18next"

import { Grid } from "@/components"
import { useFormField } from "@/components/Form"
import { Label, RegionalCenterSelect, TextInput, type RegionalCenterSelectOption } from "@/components/Inputs"

const REGIONAL_CENTER = "regional_center"
const OTHER = "other"

type ReferralSource = typeof REGIONAL_CENTER | typeof OTHER | ""

function initialSource(regionalCenterId: unknown, referredByOther: unknown): ReferralSource {
	if(regionalCenterId) return REGIONAL_CENTER
	if(typeof referredByOther === "string" && referredByOther.length > 0) return OTHER
	return ""
}

export interface ReferralFieldsProps {
	regionalCenterOptions: RegionalCenterSelectOption[]
	regionalCenterIdName?: string
	referredByOtherName?: string
	uciNumberName?: string
	sourceLabel?: string
	regionalCenterLabel?: string
	otherLabel?: string
	uciLabel?: string
	required?: boolean
}

export function ReferralFields({
	regionalCenterOptions,
	regionalCenterIdName = "client.regional_center_id",
	referredByOtherName = "client.referred_by_other",
	uciNumberName = "client.uci_number",
	sourceLabel,
	regionalCenterLabel,
	otherLabel,
	uciLabel,
	required = false,
}: ReferralFieldsProps) {
	const { t } = useTranslation()
	const [regionalCenterId, setRegionalCenterId] = useFormField(regionalCenterIdName)
	const [referredByOther, setReferredByOther] = useFormField(referredByOtherName)
	const [, setUciNumber] = useFormField(uciNumberName)
	const [sourceOverride, setSourceOverride] = useState<ReferralSource | null>(null)
	const source = sourceOverride ?? initialSource(regionalCenterId, referredByOther)

	const resolvedSourceLabel = sourceLabel ?? t("views.clients.referral.source")
	const resolvedRegionalCenterLabel = regionalCenterLabel ?? t("views.clients.referral.regional_center")
	const resolvedOtherLabel = otherLabel ?? t("views.clients.referral.other")
	const resolvedUciLabel = uciLabel ?? t("views.clients.referral.uci_number")

	const clearRegionalCenterFields = () => {
		setRegionalCenterId(null)
		setUciNumber("")
	}

	return (
		<>
			<Grid.Col span={ 12 }>
				<Grid>
					<Grid.Col span={ { xxs: 12, sm: 4 } }>
						<Label required={ required } htmlFor="client-referral-source-search">{ resolvedSourceLabel }</Label>
						<MantineSelect
							id="client-referral-source-search"
							autoComplete="off"
							data={ [
								{ value: REGIONAL_CENTER, label: t("views.clients.referral.regional_center_option") },
								{ value: OTHER, label: t("views.clients.referral.other") },
							] }
							value={ source || null }
							clearable={ !required }
							required={ required }
							onChange={ (value) => {
								if(value === REGIONAL_CENTER) {
									setSourceOverride(REGIONAL_CENTER)
									setReferredByOther("")
									return
								}

								if(value === OTHER) {
									setSourceOverride(OTHER)
									clearRegionalCenterFields()
									return
								}

								setSourceOverride("")
								clearRegionalCenterFields()
								setReferredByOther("")
							} }
						/>
					</Grid.Col>
				</Grid>
			</Grid.Col>
			{ source === REGIONAL_CENTER && (
				<>
					<Grid.Col span={ { xxs: 12, sm: 6 } }>
						<RegionalCenterSelect
							name={ regionalCenterIdName }
							label={ resolvedRegionalCenterLabel }
							centers={ regionalCenterOptions }
							required={ required }
							clearable={ !required }
						/>
					</Grid.Col>
					<Grid.Col span={ { xxs: 12, sm: 6 } }>
						<TextInput
							name={ uciNumberName }
							label={ resolvedUciLabel }
						/>
					</Grid.Col>
				</>
			) }
			{ source === OTHER && (
				<Grid.Col span={ 12 }>
					<Grid>
						<Grid.Col span={ { xxs: 12, sm: 6 } }>
							<TextInput
								name={ referredByOtherName }
								label={ resolvedOtherLabel }
								required={ required }
							/>
						</Grid.Col>
					</Grid>
				</Grid.Col>
			) }
		</>
	)
}
