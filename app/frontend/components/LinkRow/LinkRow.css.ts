import { css } from "@linaria/core"

import { vars } from "@/lib/theme"

export const surface = css`
	&& {
		border-radius: ${ vars.radius.sm };
		padding: 4px ${ vars.spacing.xs };
		margin: -4px calc(${ vars.spacing.xs } * -1);
		transition: background-color 120ms ease;
	}

	&:hover {
		background-color: light-dark(${ vars.colors.gray[1] }, ${ vars.colors.dark[5] });
	}
`

export const link = css`
	text-decoration: none;
	color: inherit;
	cursor: pointer;

	&:hover {
		text-decoration: none;
	}
`
