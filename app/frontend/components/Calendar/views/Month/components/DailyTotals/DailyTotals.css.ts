import { css } from "@linaria/core"

import { vars } from "@/lib/theme"

export const dailyTotals = css`
	width: 100%;
	border-top: 1px solid light-dark(${ vars.colors.gray[5] }, ${ vars.colors.gray[8] })
`

export const line = css`
	height: ${ vars.spacing.md };
`

export const label = css`
	min-width: 0;
`

export const labelText = css`
	overflow: hidden;
	text-overflow: ellipsis;
	white-space: nowrap;
`

export const dot = css`
	flex: none;
	width: 8px;
	height: 8px;
	border-radius: 50%;
`

export const incomplete = css`
	background-color: light-dark(${ vars.colors.yellow[1] }, ${ vars.colors.dark[5] });
	color: light-dark(${ vars.colors.yellow[9] }, ${ vars.colors.yellow[2] });
`
