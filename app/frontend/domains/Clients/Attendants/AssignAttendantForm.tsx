import { isEmpty } from "es-toolkit/compat"
import { useEffect, useRef, useState } from "react"
import { useTranslation } from "react-i18next"

import { Stack } from "@/components"
import { Form, Submit } from "@/components/Form"
import { DateInput, Select } from "@/components/Inputs"
import { Routes } from "@/lib"
import { datetime } from "@/lib/formatters"
import { useGetClientAttendantOptions } from "@/queries"

import { AssignAttendantFilters } from "./AssignAttendantFilters"
import {
	defaultFacetSelection,
	emptyFacetSelection,
	filterCandidates,
	unmetMatchingTagNames,
	type AttendantFacetSelection,
} from "./filterCandidates"

interface AssignAttendantFormProps {
	clientSlug: string
}

export function AssignAttendantForm({ clientSlug }: AssignAttendantFormProps) {
	const { t } = useTranslation()
	const [selection, setSelection] = useState<AttendantFacetSelection>(emptyFacetSelection)
	const defaultsAppliedRef = useRef(false)
	const { data, isStale, refetch } = useGetClientAttendantOptions({ slug: clientSlug })
	const candidates = data?.employees ?? []
	const facets = data?.facets ?? { requirements: [], trainings: [], credentials: [], matching_tags: [] }
	const visibleCandidates = filterCandidates(candidates, selection)

	useEffect(() => {
		if(!data || defaultsAppliedRef.current) return

		setSelection(defaultFacetSelection(data.facets.trainings))
		defaultsAppliedRef.current = true
	}, [data])

	const options = visibleCandidates.map(candidate => {
		const unmetTagNames = unmetMatchingTagNames(candidate, facets.matching_tags)
		const suffixes = [
			candidate.unmet_names.length > 0
				? t("views.clients.show.care.fields.unmet_suffix", { names: candidate.unmet_names.join(", ") })
				: null,
			unmetTagNames.length > 0
				? t("views.clients.show.care.fields.unmet_tags_suffix", { names: unmetTagNames.join(", ") })
				: null,
		].filter(suffix => suffix !== null)

		return {
			value: candidate.id,
			label: suffixes.length > 0 ? `${candidate.name} (${suffixes.join("; ")})` : candidate.name,
		}
	})

	return (
		<Form
			action={ Routes.clientAttendants(clientSlug) }
			method="post"
			initialData={ {
				clients_attendant: {
					attendant_id: "",
					role: "attendant",
					starts_at: datetime.dateUrl(new Date()),
				},
			} }
		>
			<Stack gap="sm">
				<AssignAttendantFilters
					requirements={ facets.requirements }
					trainings={ facets.trainings }
					credentials={ facets.credentials }
					matchingTags={ facets.matching_tags }
					selection={ selection }
					onChange={ setSelection }
				/>
				<Select
					name="clients_attendant.attendant_id"
					label={ t("views.clients.show.care.fields.attendant") }
					options={ options }
					required
					searchable
					clearable
					onDropdownOpen={ () => {
						if(isEmpty(data?.employees) || isStale) refetch()
					} }
				/>
				<DateInput
					name="clients_attendant.starts_at"
					label={ t("views.common.dates.starts") }
					valueFormat="YYYY-MM-DD"
				/>
				<Select
					name="clients_attendant.role"
					label={ t("views.clients.show.care.fields.role") }
					options={ [
						{ value: "attendant", label: t("views.clients.show.care.roles.attendant") },
						{ value: "backup", label: t("views.clients.show.care.roles.backup") },
					] }
					clearable={ false }
				/>
				<Submit>{ t("views.clients.show.care.add_attendant") }</Submit>
			</Stack>
		</Form>
	)
}
