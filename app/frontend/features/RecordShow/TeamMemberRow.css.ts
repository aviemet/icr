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
	cursor: pointer;
	border-radius: ${ vars.radius.sm };
	padding: 4px ${ vars.spacing.xs };
	margin: -4px calc(${ vars.spacing.xs } * -1);
	transition: background-color 120ms ease;

	&:hover {
		text-decoration: none;
		background-color: light-dark(${ vars.colors.gray[1] }, ${ vars.colors.dark[5] });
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
	color: ${ vars.colors.dimmed };
`
