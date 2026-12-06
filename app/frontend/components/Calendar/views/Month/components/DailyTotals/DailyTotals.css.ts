import { css } from "@linaria/core"

import { vars } from "@/lib/theme"

export const dailyTotals = css`
	width: 100%;
	border-top: 1px solid light-dark(${ vars.colors.gray[5] }, ${ vars.colors.gray[8] })
`

export const incomplete = css`
	background-color: light-dark(${ vars.colors.yellow[1] }, ${ vars.colors.dark[5] });
	color: light-dark(${ vars.colors.yellow[9] }, ${ vars.colors.yellow[2] });
`
