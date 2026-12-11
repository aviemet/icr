import { useTranslation } from "react-i18next"

import { Button, Group, Stack } from "@/components"
import { useFormFieldContext } from "@/components/Form"
import { FormBand } from "@/features"

import { type EmergencyPlanResponseDraft } from "./emergencyPlanDrafts"
import { EmergencyPlanResponseFields } from "./EmergencyPlanResponseFields"

function isResponseDraft(value: unknown): value is EmergencyPlanResponseDraft {
	return typeof value === "object" && value !== null && "kind" in value
}

export function EmergencyPlanResponseList() {
	const { t } = useTranslation()
	const { getValue, setValue } = useFormFieldContext()
	const raw = getValue("emergency_plan.responses")
	const responses = Array.isArray(raw) ? raw.filter(isResponseDraft) : []

	const addOther = () => {
		setValue("emergency_plan.responses", [
			...responses,
			{
				kind: "other",
				label: "",
				description: "",
				position: responses.length,
			},
		])
	}

	const removeOther = (index: number) => {
		const current = responses[index]
		if(!current) return

		if(current.id) {
			setValue("emergency_plan.responses", responses.map((response, responseIndex) => (
				responseIndex === index ? { ...response, _destroy: true } : response
			)))
			return
		}

		setValue("emergency_plan.responses", responses.filter((_, responseIndex) => responseIndex !== index))
	}

	return (
		<FormBand
			title={ t("views.clients.show.emergency.responses") }
			actions={ (
				<Button size="xs" variant="light" onClick={ addOther }>
					{ t("views.clients.show.emergency.add_response") }
				</Button>
			) }
		>
			<Stack gap="md">
				{ responses.map((response, index) => {
					if(response._destroy) return null

					return (
						<Stack key={ response.id ?? `${response.kind}-${index}` } gap="xs">
							<EmergencyPlanResponseFields index={ index } kind={ response.kind } />
							{ response.kind === "other" && (
								<Group justify="flex-end">
									<Button size="xs" variant="default" onClick={ () => removeOther(index) }>
										{ t("views.clients.show.emergency.remove_response") }
									</Button>
								</Group>
							) }
						</Stack>
					)
				}) }
			</Stack>
		</FormBand>
	)
}
