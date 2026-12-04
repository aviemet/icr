import { css } from "@linaria/core"

import { vars } from "@/lib/theme"

export const layout = css`
	display: grid;
	grid-template-columns: 1fr;
	gap: ${ vars.spacing.lg };
	align-items: start;

	@media (min-width: ${ vars.breakpoints.lg }) {
		grid-template-columns: minmax(0, 2fr) minmax(18rem, 1fr);
	}
`

export const aside = css`
	display: flex;
	flex-direction: column;
	gap: ${ vars.spacing.xs };
	min-width: 0;

	@media (min-width: ${ vars.breakpoints.lg }) {
		position: sticky;
		top: ${ vars.spacing.md };
	}
`
