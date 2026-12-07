import { css } from "@linaria/core"

import { vars } from "@/lib/theme"

export const previewCell = css`
	display: grid;
	grid-template-columns: 1fr;
	width: 11rem;
	max-width: 100%;
	padding: ${ vars.spacing.xs } 0;
	border: 1px solid light-dark(${ vars.colors.gray[4] }, ${ vars.colors.dark[4] });
	border-radius: ${ vars.radius.sm };
`
