export type TitleMarkupTag = "b" | "i" | "u"

export interface TitleSegment {
	text: string
	bold: boolean
	italic: boolean
	underline: boolean
}

const TAG_PATTERN = /\[(\/?)([biu])\]/g

export const parseTitleMarkup = (text: string): TitleSegment[] => {
	const tokens = Array.from(text.matchAll(TAG_PATTERN))
	const openIndexByTag: Partial<Record<TitleMarkupTag, number>> = {}
	const pairedIndexes = new Set<number>()

	tokens.forEach((token, tokenIndex) => {
		const tag = token[2] as TitleMarkupTag
		const openIndex = openIndexByTag[tag]
		if(token[1] === "" && openIndex === undefined) {
			openIndexByTag[tag] = tokenIndex
		} else if(token[1] === "/" && openIndex !== undefined) {
			pairedIndexes.add(openIndex)
			pairedIndexes.add(tokenIndex)
			delete openIndexByTag[tag]
		}
	})

	const segments: TitleSegment[] = []
	const state = { bold: false, italic: false, underline: false }
	let cursor = 0

	const pushText = (end: number) => {
		const segmentText = text.slice(cursor, end)
		if(segmentText) segments.push({ text: segmentText, ...state })
	}

	tokens.forEach((token, tokenIndex) => {
		if(!pairedIndexes.has(tokenIndex)) return
		pushText(token.index)
		cursor = token.index + token[0].length
		const enabled = token[1] === ""
		if(token[2] === "b") state.bold = enabled
		if(token[2] === "i") state.italic = enabled
		if(token[2] === "u") state.underline = enabled
	})
	pushText(text.length)

	return segments
}

export const stripTitleMarkup = (text: string): string => {
	return parseTitleMarkup(text).map((segment) => segment.text).join("")
}
