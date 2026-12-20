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

export const panelStack = css`
	display: flex;
	flex-direction: column;
	gap: ${ vars.spacing.md };
	min-width: 0;
`

export const flowList = css`
	&& {
		display: flex;
		flex-direction: row;
		flex-wrap: wrap;
		gap: ${ vars.spacing.sm } ${ vars.spacing.lg };
	}
`

export const contactGroups = css`
	display: flex;
	flex-wrap: wrap;
	gap: ${ vars.spacing.md } ${ vars.spacing.lg };
`

export const contactGroup = css`
	&& {
		display: flex;
		flex: 1 1 12rem;
		flex-direction: column;
		min-width: 0;
	}
`

export const supportContactName = css`
	display: flex;
	flex-direction: column;
	gap: 2px;
	min-width: 0;
`

export const supportContactPhone = css`
	font-size: ${ vars.fontSizes.xs };
	color: ${ vars.colors.dimmed };
`
