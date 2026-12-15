import { css } from "@linaria/core"

import { vars } from "@/lib/theme"

export const columns = css`
	display: grid;
	grid-template-columns: 1fr;
	gap: ${ vars.spacing.lg };
	align-items: start;

	@media (min-width: ${ vars.breakpoints.md }) {
		grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
	}
`
