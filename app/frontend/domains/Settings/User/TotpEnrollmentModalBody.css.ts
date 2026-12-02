import { css } from "@linaria/core"

import { vars } from "@/lib/theme"

export const qr = css`
	display: block;
	border: 1px solid light-dark(${ vars.colors.gray[3] }, ${ vars.colors.dark[4] });
	border-radius: ${ vars.radius.md };
	box-shadow: ${ vars.shadows.sm };
	background: ${ vars.colors.white };
`

export const secretButton = css`
	display: inline-flex;
	align-items: center;
	justify-content: center;
	gap: ${ vars.spacing.xs };
	max-width: 100%;
	padding: 0.45rem 0.75rem;
	border: 1px solid light-dark(${ vars.colors.gray[3] }, ${ vars.colors.dark[4] });
	border-radius: ${ vars.radius.md };
	background: light-dark(${ vars.colors.gray[0] }, ${ vars.colors.dark[6] });
	color: light-dark(${ vars.colors.dark[7] }, ${ vars.colors.gray[0] });
	cursor: pointer;
	font: inherit;
	font-family: ${ vars.fontFamilyMonospace };
	font-size: ${ vars.fontSizes.sm };
	line-height: 1.4;
	text-align: center;
	transition: background-color 120ms ease, border-color 120ms ease;

	&:hover {
		background: light-dark(${ vars.colors.gray[1] }, ${ vars.colors.dark[5] });
		border-color: light-dark(${ vars.colors.gray[4] }, ${ vars.colors.dark[3] });
	}
`

export const secretValue = css`
	min-width: 0;
	word-break: break-all;
`

export const secretIcon = css`
	flex: 0 0 auto;
	opacity: 0.7;
`
