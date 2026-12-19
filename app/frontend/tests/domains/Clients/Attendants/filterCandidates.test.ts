import { describe, expect, it } from "vitest"

import {
	candidateMatchesFacets,
	defaultFacetSelection,
	emptyFacetSelection,
	filterCandidates,
	unmetMatchingTagNames,
} from "@/domains/Clients/Attendants/filterCandidates"
import { type AttendantCandidate } from "@/queries"

const eligible: AttendantCandidate = {
	id: "eligible",
	name: "Eligible Attendant",
	met_requirement_ids: ["req-1"],
	met_training_ids: ["training-1"],
	met_credential_types: ["drivers_license"],
	met_matching_tag_ids: ["tag-1"],
	unmet_names: [],
}

const unmet: AttendantCandidate = {
	id: "unmet",
	name: "Unmet Attendant",
	met_requirement_ids: [],
	met_training_ids: [],
	met_credential_types: [],
	met_matching_tag_ids: [],
	unmet_names: ["Protocol"],
}

describe("filterCandidates", () => {
	it("returns the full list when no facets are selected", () => {
		expect(filterCandidates([eligible, unmet], emptyFacetSelection())).toEqual([eligible, unmet])
	})

	it("keeps only candidates who meet every selected facet", () => {
		const filtered = filterCandidates([eligible, unmet], {
			requirementIds: ["req-1"],
			trainingIds: ["training-1"],
			credentialTypes: [],
			matchingTagIds: [],
		})

		expect(filtered).toEqual([eligible])
		expect(candidateMatchesFacets(unmet, {
			requirementIds: ["req-1"],
			trainingIds: [],
			credentialTypes: [],
			matchingTagIds: [],
		})).toBe(false)
	})

	it("keeps only candidates who carry every selected matching tag", () => {
		expect(filterCandidates([eligible, unmet], {
			...emptyFacetSelection(),
			matchingTagIds: ["tag-1"],
		})).toEqual([eligible])
	})

	it("lists the client matching tags a candidate lacks", () => {
		const tags = [{ id: "tag-1", name: "Cat friendly" }, { id: "tag-2", name: "Spanish" }]

		expect(unmetMatchingTagNames(eligible, tags)).toEqual(["Spanish"])
		expect(unmetMatchingTagNames(unmet, tags)).toEqual(["Cat friendly", "Spanish"])
	})

	it("still considers unmet candidates matchable when filters are cleared", () => {
		expect(candidateMatchesFacets(unmet, emptyFacetSelection())).toBe(true)
	})

	it("defaults training filters to required client trainings only", () => {
		expect(defaultFacetSelection([
			{ id: "training-1", name: "Required Protocol", required: true },
			{ id: "training-2", name: "Optional From Requirement", required: false },
		])).toEqual({
			requirementIds: [],
			trainingIds: ["training-1"],
			credentialTypes: [],
			matchingTagIds: [],
		})
	})
})
