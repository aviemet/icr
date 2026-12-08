import { css } from "@linaria/core"

import { vars } from "@/lib/theme"

export const budgetRow = css`
	display: flex;
	flex-wrap: wrap;
	align-items: center;
	gap: ${ vars.spacing.xs } ${ vars.spacing.lg };
	margin-top: ${ vars.spacing.sm };
`

export const budgetItem = css`
	display: inline-flex;
	align-items: baseline;
	gap: 6px;
`

export const budgetLabel = css`
	color: light-dark(${ vars.colors.gray[6] }, ${ vars.colors.dark[1] });
`

export const budgetValue = css`
	font-weight: 600;
	font-variant-numeric: tabular-nums;
`

export const budgetAlert = css`
	color: light-dark(${ vars.colors.red[7] }, ${ vars.colors.red[4] });
	font-weight: 600;
`

export const toolbar = css`
	display: flex;
	flex-wrap: wrap;
	align-items: center;
	gap: ${ vars.spacing.sm };
`

export const weeksControl = css`
	display: inline-flex;
	align-items: center;
	gap: ${ vars.spacing.xs };
	flex: 0 0 auto;
`

export const weeksLabel = css`
	flex: 0 0 auto;
	white-space: nowrap;
	font-size: ${ vars.fontSizes.sm };
	font-weight: 500;
`

export const weeksInput = css`
	width: 5.5rem;
	flex: 0 0 auto;
`

export const toolbarSpacer = css`
	flex: 1 1 auto;
	min-width: ${ vars.spacing.sm };
`

export const columnHelp = css`
	display: inline-flex;
	align-items: center;
	gap: 4px;
`

export const claimColumn = css`
	background-color: light-dark(
		${ vars.colors.blue[0] },
		${ vars.colors.dark[6] }
	);
`
