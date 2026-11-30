import { Select as MantineSelect } from "@mantine/core"
import { useState } from "react"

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
}

export function ReferralFields({
	regionalCenterOptions,
	regionalCenterIdName = "client.regional_center_id",
	referredByOtherName = "client.referred_by_other",
	uciNumberName = "client.uci_number",
	sourceLabel = "Referral source",
	regionalCenterLabel = "Regional Center",
	otherLabel = "Other / privately funded",
	uciLabel = "UCI Number",
}: ReferralFieldsProps) {
	const [regionalCenterId, setRegionalCenterId] = useFormField(regionalCenterIdName)
	const [referredByOther, setReferredByOther] = useFormField(referredByOtherName)
	const [, setUciNumber] = useFormField(uciNumberName)
	const [source, setSource] = useState<ReferralSource>(
		() => initialSource(regionalCenterId, referredByOther),
	)

	const clearRegionalCenterFields = () => {
		setRegionalCenterId(null)
		setUciNumber("")
	}

	return (
		<>
			<Grid.Col span={ 12 }>
				<Label htmlFor="client-referral-source-search">{ sourceLabel }</Label>
				<MantineSelect
					id="client-referral-source-search"
					autoComplete="off"
					data={ [
						{ value: REGIONAL_CENTER, label: "Regional center" },
						{ value: OTHER, label: "Other / privately funded" },
					] }
					value={ source || null }
					clearable
					onChange={ (value) => {
						if(value === REGIONAL_CENTER) {
							setSource(REGIONAL_CENTER)
							setReferredByOther("")
							return
						}

						if(value === OTHER) {
							setSource(OTHER)
							clearRegionalCenterFields()
							return
						}

						setSource("")
						clearRegionalCenterFields()
						setReferredByOther("")
					} }
				/>
			</Grid.Col>
			{ source === REGIONAL_CENTER && (
				<>
					<Grid.Col span={ { xxs: 12, sm: 6 } }>
						<RegionalCenterSelect
							name={ regionalCenterIdName }
							label={ regionalCenterLabel }
							centers={ regionalCenterOptions }
						/>
					</Grid.Col>
					<Grid.Col span={ { xxs: 12, sm: 6 } }>
						<TextInput
							name={ uciNumberName }
							label={ uciLabel }
						/>
					</Grid.Col>
				</>
			) }
			{ source === OTHER && (
				<Grid.Col span={ { xxs: 12, sm: 6 } }>
					<TextInput
						name={ referredByOtherName }
						label={ otherLabel }
					/>
				</Grid.Col>
			) }
		</>
	)
}
