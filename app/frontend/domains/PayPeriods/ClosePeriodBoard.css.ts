import { css } from "@linaria/core"

import { vars } from "@/lib/theme"

export const closePanel = css`
	display: flex;
	flex-direction: column;
	gap: 0;
	min-width: 0;
`

export const panelSection = css`
	display: flex;
	flex-direction: column;
	gap: ${ vars.spacing.sm };
	padding: ${ vars.spacing.md } 0;

	&:first-child {
		padding-top: 0;
	}

	&:last-child {
		padding-bottom: 0;
	}

	& + & {
		border-top: 1px solid light-dark(${ vars.colors.gray[3] }, ${ vars.colors.dark[4] });
	}
`

export const sectionTitle = css`
	font-size: ${ vars.fontSizes.sm };
	font-weight: 600;
	line-height: 1.3;
`

export const prose = css`
	display: flex;
	flex-direction: column;
	gap: ${ vars.spacing.sm };
	max-width: 42rem;
`

export const proseText = css`
	font-size: ${ vars.fontSizes.sm };
	line-height: 1.55;
	color: light-dark(${ vars.colors.gray[7] }, ${ vars.colors.dark[0] });
`

export const requirements = css`
	display: flex;
	flex-direction: column;
	gap: 0;
	border: 1px solid light-dark(${ vars.colors.gray[3] }, ${ vars.colors.dark[4] });
	border-radius: ${ vars.radius.sm };
	overflow: hidden;
	width: 100%;
	max-width: 28rem;
`

export const requirementRow = css`
	display: flex;
	align-items: center;
	gap: ${ vars.spacing.sm };
	padding: ${ vars.spacing.sm } ${ vars.spacing.md };
	background-color: light-dark(${ vars.colors.gray[0] }, ${ vars.colors.dark[7] });

	& + & {
		border-top: 1px solid light-dark(${ vars.colors.gray[3] }, ${ vars.colors.dark[4] });
	}
`

export const requirementLabel = css`
	font-size: ${ vars.fontSizes.sm };
	line-height: 1.3;
	min-width: 0;
`

export const actions = css`
	display: flex;
	flex-direction: column;
	gap: ${ vars.spacing.sm };
`
