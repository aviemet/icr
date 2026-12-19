export function matchingTagSelectOptions(
	activeOptions: Schema.MatchingTagsOptions[],
	currentTags: Schema.MatchingTagsOptions[],
	archivedLabel: (name: string) => string,
) {
	const activeIds = new Set(activeOptions.map(tag => tag.id))
	const archivedCurrent = currentTags.filter(tag => !activeIds.has(tag.id))

	return [
		...activeOptions.map(tag => ({ value: tag.id, label: tag.name })),
		...archivedCurrent.map(tag => ({ value: tag.id, label: archivedLabel(tag.name) })),
	]
}
