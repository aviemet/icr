import { css } from "@linaria/core"

import { vars } from "@/lib/theme"

export const anchor = css`
	position: relative;
	height: 0;
	z-index: 150;
`

export const pill = css`
	position: absolute;
	left: 50%;
	bottom: 0;
	transform: translateX(-50%);
	display: inline-flex;
	align-items: center;
	gap: ${ vars.spacing.sm };
	height: calc(var(--mantine-h1-font-size) * var(--mantine-h1-line-height));
	max-width: min(90vw, 48rem);
	padding-inline: ${ vars.spacing.md } ${ vars.spacing.xs };
	border-radius: 999px;
	white-space: nowrap;
	color: light-dark(${ vars.colors.blue[9] }, ${ vars.colors.blue[1] });
	background-color: light-dark(${ vars.colors.blue[0] }, ${ vars.colors.dark[6] });
	border: 1px solid light-dark(${ vars.colors.blue[3] }, ${ vars.colors.blue[8] });
	box-shadow: ${ vars.shadows.md };
`

export const label = css`
	overflow: hidden;
	text-overflow: ellipsis;
`
