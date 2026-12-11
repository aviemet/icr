import { css } from "@linaria/core"

import { vars } from "@/lib/theme"

export const customLinks = css`
	display: flex;
	flex-direction: column;
	gap: ${ vars.spacing.sm };
	margin-top: ${ vars.spacing.sm };
	padding-top: ${ vars.spacing.sm };
	border-top: 1px solid light-dark(${ vars.colors.gray[3] }, ${ vars.colors.dark[4] });
`

export const customLinksHeader = css`
	display: flex;
	align-items: center;
	justify-content: space-between;
	gap: ${ vars.spacing.sm };
`

export const customLinksList = css`
	display: flex;
	flex-direction: column;
	gap: ${ vars.spacing.xs };
`

export const careStack = css`
	display: flex;
	flex-direction: column;
	gap: ${ vars.spacing.md };
	min-width: 0;
`

export const careStaff = css`
	display: grid;
	grid-template-columns: repeat(auto-fill, minmax(11.5rem, 1fr));
	gap: ${ vars.spacing.sm };
	align-items: start;
`
