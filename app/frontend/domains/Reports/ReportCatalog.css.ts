import { css } from "@linaria/core"

import { vars } from "@/lib/theme"

export const search = css`
	max-width: 28rem;

	@media (max-width: ${ vars.breakpoints.sm }) {
		max-width: none;
	}
`
