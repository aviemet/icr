import { css } from "@linaria/core"

import { vars } from "@/lib/theme"

export const masonry = css`
	column-width: 22rem;
	column-gap: ${ vars.spacing.md };
`

export const block = css`
	display: inline-block;
	width: 100%;
	margin-bottom: ${ vars.spacing.md };
	break-inside: avoid;
`

export const title = css`
	margin-bottom: ${ vars.spacing.sm };
	font-size: ${ vars.fontSizes.sm };
	font-weight: 600;
	letter-spacing: 0.04em;
	text-transform: uppercase;
	color: light-dark(${ vars.colors.primaryColors[8] }, ${ vars.colors.primaryColors[3] });
`

export const options = css`
	display: flex;
	flex-direction: column;
	gap: ${ vars.spacing.xs };
`
