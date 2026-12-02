import { css } from "@linaria/core"

import { vars } from "@/lib/theme"

export const panelCol = css`
	display: flex;

	& > * {
		flex: 1 1 auto;
		width: 100%;
		min-width: 0;
	}
`

export const panel = css`
	height: 100%;

	& > :last-child {
		display: flex;
		flex: 1;
		flex-direction: column;
		min-height: 0;
	}
`

export const fill = css`
	flex: 1 1 auto;
	width: 100%;
	min-height: 100%;
`

export const actions = css`
	display: flex;
	justify-content: flex-end;
	margin-top: auto;
	padding-top: ${ vars.spacing.md };
`
