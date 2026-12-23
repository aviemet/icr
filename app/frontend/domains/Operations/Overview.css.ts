import { css } from "@linaria/core"

import { vars } from "@/lib/theme"

export const board = css`
	display: grid;
	grid-template-columns: minmax(0, 1fr);
	gap: ${ vars.spacing.md };
	align-items: stretch;

	@media (min-width: ${ vars.breakpoints.md }) {
		grid-template-columns: repeat(2, minmax(0, 1fr));
	}
`

export const stack = css`
	display: flex;
	flex-direction: column;
	gap: ${ vars.spacing.md };
	min-width: 0;

	& > * {
		flex: 1 1 0;
	}
`

export const single = css`
	display: grid;
	grid-template-columns: minmax(0, 1fr);

	@media (min-width: ${ vars.breakpoints.md }) {
		max-width: 50%;
	}
`
