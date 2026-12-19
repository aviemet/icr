import { Checkbox } from "@mantine/core"
import { useTranslation } from "react-i18next"

import { Button, Group, Stack, Text } from "@/components"
import {
	type AttendantCredentialFacet,
	type AttendantMatchingTagFacet,
	type AttendantRequirementFacet,
	type AttendantTrainingFacet,
} from "@/queries"

import { emptyFacetSelection, type AttendantFacetSelection } from "./filterCandidates"

interface AssignAttendantFiltersProps {
	requirements: AttendantRequirementFacet[]
	trainings: AttendantTrainingFacet[]
	credentials: AttendantCredentialFacet[]
	matchingTags: AttendantMatchingTagFacet[]
	selection: AttendantFacetSelection
	onChange: (selection: AttendantFacetSelection) => void
}

export function AssignAttendantFilters({
	requirements,
	trainings,
	credentials,
	matchingTags,
	selection,
	onChange,
}: AssignAttendantFiltersProps) {
	const { t } = useTranslation()
	const hasFacets = requirements.length > 0
		|| trainings.length > 0
		|| credentials.length > 0
		|| matchingTags.length > 0
	if(!hasFacets) return null

	const allRequirementIds = requirements.map(requirement => requirement.id)
	const meetsAllChecked = allRequirementIds.length > 0
		&& allRequirementIds.every(requirementId => selection.requirementIds.includes(requirementId))

	const toggleValue = (values: string[], value: string, checked: boolean) => (
		checked
			? [...values, value]
			: values.filter(entry => entry !== value)
	)

	return (
		<Stack gap="sm">
			<Group justify="space-between" align="center">
				<Text size="sm" fw={ 500 }>
					{ t("views.clients.show.care.filters.title") }
				</Text>
				<Button
					size="xs"
					variant="subtle"
					onClick={ () => onChange(emptyFacetSelection()) }
				>
					{ t("views.clients.show.care.filters.clear") }
				</Button>
			</Group>

			{ requirements.length > 0 && (
				<Stack gap="xs">
					<Text size="xs" c="dimmed">
						{ t("views.clients.show.care.filters.requirements") }
					</Text>
					<Checkbox
						label={ t("views.clients.show.care.filters.meets_all_requirements") }
						checked={ meetsAllChecked }
						onChange={ (event) => {
							onChange({
								...selection,
								requirementIds: event.currentTarget.checked ? allRequirementIds : [],
							})
						} }
					/>
					{ requirements.map(requirement => (
						<Checkbox
							key={ requirement.id }
							label={ requirement.name }
							checked={ selection.requirementIds.includes(requirement.id) }
							onChange={ (event) => {
								onChange({
									...selection,
									requirementIds: toggleValue(
										selection.requirementIds,
										requirement.id,
										event.currentTarget.checked,
									),
								})
							} }
						/>
					)) }
				</Stack>
			) }

			{ trainings.length > 0 && (
				<Stack gap="xs">
					<Text size="xs" c="dimmed">
						{ t("views.clients.show.care.filters.trainings") }
					</Text>
					{ trainings.map(training => (
						<Checkbox
							key={ training.id }
							label={ training.name }
							checked={ selection.trainingIds.includes(training.id) }
							onChange={ (event) => {
								onChange({
									...selection,
									trainingIds: toggleValue(
										selection.trainingIds,
										training.id,
										event.currentTarget.checked,
									),
								})
							} }
						/>
					)) }
				</Stack>
			) }

			{ credentials.length > 0 && (
				<Stack gap="xs">
					<Text size="xs" c="dimmed">
						{ t("views.clients.show.care.filters.credentials") }
					</Text>
					{ credentials.map(credential => (
						<Checkbox
							key={ credential.type }
							label={ credential.name }
							checked={ selection.credentialTypes.includes(credential.type) }
							onChange={ (event) => {
								onChange({
									...selection,
									credentialTypes: toggleValue(
										selection.credentialTypes,
										credential.type,
										event.currentTarget.checked,
									),
								})
							} }
						/>
					)) }
				</Stack>
			) }

			{ matchingTags.length > 0 && (
				<Stack gap="xs">
					<Text size="xs" c="dimmed">
						{ t("views.clients.show.care.filters.matching_tags") }
					</Text>
					{ matchingTags.map(tag => (
						<Checkbox
							key={ tag.id }
							label={ tag.name }
							checked={ selection.matchingTagIds.includes(tag.id) }
							onChange={ (event) => {
								onChange({
									...selection,
									matchingTagIds: toggleValue(
										selection.matchingTagIds,
										tag.id,
										event.currentTarget.checked,
									),
								})
							} }
						/>
					)) }
				</Stack>
			) }
		</Stack>
	)
}
