import { css } from "@linaria/core"

import { vars } from "@/lib/theme"

export const manageLink = css`
	font-size: ${ vars.fontSizes.xs };
	color: ${ vars.colors.dimmed };
	text-decoration: underline;
	text-underline-offset: 2px;

	&:hover {
		color: light-dark(${ vars.colors.gray[8] }, ${ vars.colors.gray[3] });
	}
`
