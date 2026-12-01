import { css } from "@linaria/core"

import { vars } from "@/lib/theme"

export const entryLabel = css`
	display: block;
	font-size: ${ vars.fontSizes.sm };
	font-weight: 400;
	line-height: 1.3;
	color: light-dark(${ vars.colors.gray[8] }, ${ vars.colors.gray[2] });
`

export const entryValue = css`
	display: block;
	font-size: ${ vars.fontSizes.sm };
	font-weight: 600;
	line-height: 1.3;
`
