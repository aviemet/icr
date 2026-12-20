import { useTranslation } from "react-i18next"

import { Grid, Text } from "@/components"
import { Form, FormConsumer, Submit } from "@/components/Form"
import { NumberInput, Select, TextInput, Textarea } from "@/components/Inputs"
import { StepUpField, WitnessFields, type StepUpState } from "@/features/Mar"
import { Routes } from "@/lib"

export type SupplyKind = "received" | "wasted" | "returned" | "destroyed" | "adjustment"

const WITNESSED_KINDS: SupplyKind[] = ["wasted", "returned", "destroyed", "adjustment"]
const ADJUST_KINDS: SupplyKind[] = ["returned", "destroyed", "adjustment"]

const isSupplyKind = (value: unknown): value is SupplyKind => {
	return value === "received" || value === "wasted" || value === "returned" || value === "destroyed" || value === "adjustment"
}

interface SupplyEntryFormProps {
	clientSlug: string
	prescription: Pick<Schema.PrescriptionsPersisted, "id" | "controlled" | "on_hand"> & { pharmacy_name?: string | null }
	canAdjust: boolean
	defaultKind?: SupplyKind
	witnessOptions: Schema.EmployeesMember[]
	stepUp: StepUpState
	onSuccess?: () => void
}

export function SupplyEntryForm({
	clientSlug,
	prescription,
	canAdjust,
	defaultKind = "received",
	witnessOptions,
	stepUp,
	onSuccess,
}: SupplyEntryFormProps) {
	const { t } = useTranslation()
	const kinds: SupplyKind[] = ["received", "wasted", ...(canAdjust ? ADJUST_KINDS : [])]

	return (
		<Form
			action={ Routes.clientPrescriptionInventoryEntries(clientSlug, prescription.id) }
			method="post"
			initialData={ {
				kind: defaultKind,
				quantity: "",
				source: prescription.pharmacy_name ?? "",
				reason: "",
				witness_id: "",
				witness_password: "",
				step_up_password: "",
			} }
			onSuccess={ onSuccess }
		>
			<FormConsumer>
				{ ({ getFormData }) => {
					const kind = getFormData().kind
					const selectedKind: SupplyKind = isSupplyKind(kind) ? kind : "received"
					const witnessed = WITNESSED_KINDS.includes(selectedKind) || (prescription.controlled && selectedKind === "received")

					return (
						<Grid>
							<Grid.Col span={ 12 }>
								<Text size="sm" c="dimmed">
									{ t("views.medications.supply.on_hand", { count: prescription.on_hand ?? 0 }) }
								</Text>
							</Grid.Col>
							<Grid.Col span={ { xs: 12, sm: 6 } }>
								<Select
									name="kind"
									label={ t("views.medications.supply.kind") }
									options={ kinds.map(value => ({ value, label: t(`views.medications.ledger_kinds.${value}`) })) }
									required
								/>
							</Grid.Col>
							<Grid.Col span={ { xs: 12, sm: 6 } }>
								<NumberInput
									name="quantity"
									label={ selectedKind === "adjustment"
										? t("views.medications.supply.adjustment_quantity")
										: t("views.medications.supply.quantity") }
									description={ selectedKind === "adjustment" ? t("views.medications.supply.adjustment_hint") : undefined }
									decimalScale={ 2 }
									allowNegative={ selectedKind === "adjustment" }
									required
								/>
							</Grid.Col>
							{ selectedKind === "received" && (
								<Grid.Col span={ 12 }>
									<TextInput name="source" label={ t("views.medications.supply.source") } />
								</Grid.Col>
							) }
							<Grid.Col span={ 12 }>
								<Textarea
									name="reason"
									label={ t("views.medications.supply.reason") }
									minRows={ 2 }
									required={ WITNESSED_KINDS.includes(selectedKind) }
								/>
							</Grid.Col>
							{ witnessed && (
								<Grid.Col span={ 12 }>
									<WitnessFields witnessOptions={ witnessOptions } />
								</Grid.Col>
							) }
							{ prescription.controlled && (
								<Grid.Col span={ 12 }>
									<StepUpField stepUp={ stepUp } />
								</Grid.Col>
							) }
							<Grid.Col span={ 12 }>
								<Submit>{ t("views.medications.supply.submit") }</Submit>
							</Grid.Col>
						</Grid>
					)
				} }
			</FormConsumer>
		</Form>
	)
}
