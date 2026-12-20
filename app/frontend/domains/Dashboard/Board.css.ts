import { css } from "@linaria/core"

import { vars } from "@/lib/theme"

export const viewport = css`
	width: 100%;
	padding: ${ vars.spacing.md };
`

export const chrome = css`
	display: flex;
	flex-wrap: wrap;
	justify-content: space-between;
	align-items: center;
	gap: ${ vars.spacing.md };
`

export const row = css`
	display: grid;
	grid-template-columns: repeat(auto-fit, minmax(min(100%, 18rem), 1fr));
	gap: ${ vars.spacing.md };
	align-items: stretch;
`

export const identity = css`
	display: flex;
	flex-direction: column;
	gap: 4px;
	min-width: 0;
`

export const subtitle = css`
	font-size: ${ vars.fontSizes.sm };
	color: ${ vars.colors.dimmed };
`

export const listMeta = css`
	flex: 0 0 auto;
	color: ${ vars.colors.dimmed };
	font-size: ${ vars.fontSizes.xs };
`
