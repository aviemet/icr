import { css } from "@linaria/core"

import { vars } from "@/lib/theme"

export const teamRow = css`
	display: flex;
	align-items: center;
	gap: ${ vars.spacing.sm };
	min-width: 0;
`

export const teamRowLink = css`
	display: flex;
	align-items: center;
	gap: ${ vars.spacing.sm };
	min-width: 0;
	text-decoration: none;
	color: inherit;
	border-radius: ${ vars.radius.sm };

	&:hover {
		opacity: 0.82;
	}
`

export const teamMeta = css`
	display: flex;
	flex-direction: column;
	gap: 2px;
	min-width: 0;
`

export const teamRole = css`
	font-size: ${ vars.fontSizes.xs };
	color: light-dark(${ vars.colors.gray[6] }, ${ vars.colors.dark[1] });
`
