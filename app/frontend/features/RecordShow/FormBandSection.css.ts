import { css } from "@linaria/core"

import { vars } from "@/lib/theme"

export const section = css`
	display: grid;
	grid-template-columns: minmax(0, 1fr);
	gap: ${ vars.spacing.md };
	@media (min-width: ${ vars.breakpoints.md }) {
		grid-template-columns: minmax(12rem, 1fr) minmax(0, 2.5fr);
		gap: ${ vars.spacing.xl };
	}
`

export const divided = css`
	margin-top: ${ vars.spacing.lg };
	padding-top: ${ vars.spacing.lg };
	border-top: 1px solid light-dark(${ vars.colors.gray[3] }, ${ vars.colors.dark[4] });
`

export const heading = css`
	display: flex;
	flex-direction: column;
	gap: 4px;
	min-width: 0;
`

export const title = css`
	font-size: ${ vars.fontSizes.sm };
	font-weight: 600;
`

export const description = css`
	font-size: ${ vars.fontSizes.xs };
	color: light-dark(${ vars.colors.gray[6] }, ${ vars.colors.dark[1] });
`

export const body = css`
	min-width: 0;
`
