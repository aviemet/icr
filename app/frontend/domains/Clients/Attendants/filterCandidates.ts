import { type AttendantCandidate, type AttendantTrainingFacet } from "@/queries"

export interface AttendantFacetSelection {
	requirementIds: string[]
	trainingIds: string[]
	credentialTypes: string[]
}

export function emptyFacetSelection(): AttendantFacetSelection {
	return {
		requirementIds: [],
		trainingIds: [],
		credentialTypes: [],
	}
}

export function defaultFacetSelection(
	trainings: AttendantTrainingFacet[],
): AttendantFacetSelection {
	return {
		requirementIds: [],
		trainingIds: trainings
			.filter(training => training.required)
			.map(training => training.id),
		credentialTypes: [],
	}
}

export function hasActiveFacetFilters(selection: AttendantFacetSelection) {
	return selection.requirementIds.length > 0
		|| selection.trainingIds.length > 0
		|| selection.credentialTypes.length > 0
}

export function candidateMatchesFacets(
	candidate: AttendantCandidate,
	selection: AttendantFacetSelection,
) {
	const meetsRequirements = selection.requirementIds.every(requirementId => (
		candidate.met_requirement_ids.includes(requirementId)
	))
	const meetsTrainings = selection.trainingIds.every(trainingId => (
		candidate.met_training_ids.includes(trainingId)
	))
	const meetsCredentials = selection.credentialTypes.every(credentialType => (
		candidate.met_credential_types.includes(credentialType)
	))

	return meetsRequirements && meetsTrainings && meetsCredentials
}

export function filterCandidates(
	candidates: AttendantCandidate[],
	selection: AttendantFacetSelection,
) {
	if(!hasActiveFacetFilters(selection)) return candidates

	return candidates.filter(candidate => candidateMatchesFacets(candidate, selection))
}
