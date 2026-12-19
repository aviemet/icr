import { css } from "@linaria/core"

import { vars } from "@/lib/theme"

export const scrollArea = css`
	overflow-x: auto;
`

export const headerRow = css`
	display: grid;
	align-items: center;
	background-color: light-dark(${ vars.colors.gray[1] }, ${ vars.colors.dark[4] });
	border-bottom: 1px solid light-dark(${ vars.colors.gray[3] }, ${ vars.colors.dark[3] });
	color: light-dark(${ vars.colors.gray[7] }, ${ vars.colors.gray[3] });
	font-size: ${ vars.fontSizes.sm };
	font-weight: 600;
	min-width: 40rem;
`

export const row = css`
	display: grid;
	align-items: center;
	background-color: light-dark(${ vars.colors.white }, ${ vars.colors.dark[7] });
	border-bottom: 1px solid light-dark(${ vars.colors.gray[3] }, ${ vars.colors.dark[3] });
	min-width: 40rem;

	&:last-child {
		border-bottom: none;
	}
`

export const draggingRow = css`
	background-color: light-dark(${ vars.colors.gray[1] }, ${ vars.colors.dark[5] });
	box-shadow: 0 4px 16px light-dark(rgb(0 0 0 / 0.12), rgb(0 0 0 / 0.4));
`

export const cell = css`
	padding: ${ vars.spacing.sm } ${ vars.spacing.md };
	min-width: 0;
`

export const headerCell = css`
	padding: ${ vars.spacing.sm } ${ vars.spacing.md };
	min-width: 0;
`

export const handle = css`
	display: flex;
	align-items: center;
	justify-content: center;
	color: light-dark(${ vars.colors.gray[6] }, ${ vars.colors.gray[4] });
	cursor: grab;

	&:active {
		cursor: grabbing;
	}
`

export const emptyState = css`
	padding: ${ vars.spacing.md };
	min-width: 40rem;
`

export const groupHeaderRow = css`
	padding: ${ vars.spacing.xs } ${ vars.spacing.md };
	background-color: light-dark(${ vars.colors.gray[0] }, ${ vars.colors.dark[6] });
	border-bottom: 1px solid light-dark(${ vars.colors.gray[3] }, ${ vars.colors.dark[3] });
	color: light-dark(${ vars.colors.gray[7] }, ${ vars.colors.gray[3] });
	font-size: ${ vars.fontSizes.xs };
	font-weight: 700;
	letter-spacing: 0.04em;
	text-transform: uppercase;
	min-width: 40rem;
`
