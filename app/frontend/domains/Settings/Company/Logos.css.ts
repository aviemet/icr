import { css } from "@linaria/core"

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
