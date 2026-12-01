export type ColumnVisibility = {
	accessor: string
	defaultHidden?: boolean
}

export function columnIsHidden(
	column: ColumnVisibility,
	hide: Record<string, boolean | undefined>,
): boolean {
	const preference = hide[column.accessor]
	if(typeof preference === "boolean") return preference

	return column.defaultHidden === true
}

export function nextColumnHide(
	column: ColumnVisibility,
	hide: Record<string, boolean>,
): Record<string, boolean> {
	const currentlyHidden = columnIsHidden(column, hide)
	const nextHide: Record<string, boolean> = { ...hide }

	if(currentlyHidden) {
		if(column.defaultHidden) {
			nextHide[column.accessor] = false
		} else {
			delete nextHide[column.accessor]
		}
	} else if(column.defaultHidden) {
		delete nextHide[column.accessor]
	} else {
		nextHide[column.accessor] = true
	}

	return nextHide
}
