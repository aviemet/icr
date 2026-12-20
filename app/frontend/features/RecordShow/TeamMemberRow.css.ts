import { css } from "@linaria/core"

import { vars } from "@/lib/theme"

export const teamMeta = css`
	display: flex;
	flex-direction: column;
	gap: 2px;
	min-width: 0;
`

export const teamRole = css`
	font-size: ${ vars.fontSizes.xs };
	color: ${ vars.colors.dimmed };
`
