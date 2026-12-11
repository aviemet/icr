import { css } from "@linaria/core"

import { vars } from "@/lib/theme"

export const split = css`
	display: grid;
	grid-template-columns: 1fr;
	gap: ${ vars.spacing.lg };
	align-items: start;

	@media (min-width: ${ vars.breakpoints.md }) {
		grid-template-columns: minmax(0, 2fr) minmax(0, 1fr);
	}
`

export const splitEqual = css`
	display: grid;
	grid-template-columns: 1fr;
	gap: ${ vars.spacing.lg };
	align-items: start;

	@media (min-width: ${ vars.breakpoints.md }) {
		grid-template-columns: repeat(2, minmax(0, 1fr));
	}
`

export const leftColumn = css`
	display: flex;
	flex-direction: column;
	gap: ${ vars.spacing.lg };
	min-width: 0;
`

export const readout = css`
	display: flex;
	flex-direction: column;
	gap: ${ vars.spacing.md };
	min-width: 0;
`

export const readoutBlock = css`
	display: flex;
	flex-direction: column;
	gap: 6px;
`

export const readoutHeading = css`
	font-size: ${ vars.fontSizes.xs };
	font-weight: 600;
	text-transform: uppercase;
	letter-spacing: 0.04em;
	color: light-dark(${ vars.colors.gray[6] }, ${ vars.colors.dark[1] });
	padding-bottom: 4px;
	border-bottom: 1px solid light-dark(${ vars.colors.gray[3] }, ${ vars.colors.dark[4] });
`

export const readoutRow = css`
	display: grid;
	grid-template-columns: minmax(0, 1fr) auto;
	column-gap: ${ vars.spacing.md };
	align-items: baseline;
`

export const readoutLabel = css`
	font-size: ${ vars.fontSizes.sm };
	color: light-dark(${ vars.colors.gray[7] }, ${ vars.colors.dark[0] });
	min-width: 0;
`

export const readoutValue = css`
	font-size: ${ vars.fontSizes.sm };
	font-weight: 600;
	font-variant-numeric: tabular-nums;
	text-align: right;
	white-space: nowrap;
`

export const readoutValueAlert = css`
	color: light-dark(${ vars.colors.red[7] }, ${ vars.colors.red[4] });
`

export const readoutLink = css`
	text-decoration: none;
	color: inherit;

	&:hover {
		text-decoration: underline;
	}
`

export const readoutHero = css`
	display: grid;
	grid-template-columns: minmax(0, 1fr) auto;
	column-gap: ${ vars.spacing.md };
	align-items: baseline;
	padding-bottom: ${ vars.spacing.sm };
	border-bottom: 1px solid light-dark(${ vars.colors.gray[4] }, ${ vars.colors.dark[3] });
`

export const readoutHeroLabel = css`
	font-size: ${ vars.fontSizes.sm };
	font-weight: 600;
	text-transform: uppercase;
	letter-spacing: 0.03em;
	color: light-dark(${ vars.colors.gray[7] }, ${ vars.colors.dark[0] });
`

export const readoutHeroValue = css`
	font-size: ${ vars.fontSizes.xl };
	font-weight: 700;
	font-variant-numeric: tabular-nums;
	line-height: 1.1;
	text-align: right;
	color: light-dark(${ vars.colors.primaryColors[8] }, ${ vars.colors.primaryColors[3] });
`
