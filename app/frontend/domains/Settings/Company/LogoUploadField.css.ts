import { css } from "@linaria/core"

import { vars } from "@/lib/theme"

export const body = css`
	flex: 1;
	min-height: 0;
	height: 100%;
`

export const dropzone = css`
	margin-top: auto;
`

export const bannerPreview = css`
	width: 240px;
	max-width: 100%;
`

export const bannerEmpty = css`
	display: flex;
	align-items: center;
	justify-content: center;
	height: 60px;
	border-radius: ${ vars.radius.md };
	border: 1px dashed light-dark(${ vars.colors.gray[4] }, ${ vars.colors.dark[3] });
`
