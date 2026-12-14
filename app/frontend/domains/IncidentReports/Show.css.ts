import { css } from "@linaria/core"

import { vars } from "@/lib/theme"

export const fields = css`
	grid-template-columns: repeat(auto-fill, minmax(15rem, 1fr));
`

export const section = css`
	&& {
		grid-template-columns: minmax(0, 1fr);
		gap: ${ vars.spacing.sm };
	}

	@media (min-width: ${ vars.breakpoints.md }) {
		&& {
			grid-template-columns: minmax(0, 1fr);
			gap: ${ vars.spacing.sm };
		}
	}
`
