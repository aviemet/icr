import { css } from "@linaria/core"

import { vars } from "@/lib/theme"

export const hasBorderLeft = css``

export const barLeft = css`
  border-left: 3px solid var(--event-bar-left-color);
`

export const barRight = css`
  border-right: 3px solid var(--event-bar-right-color);
`

export const event = css`
  font-size: ${ vars.fontSizes.xs };
  border-radius: ${ vars.radius.sm };
  color: var(--contrasting-color);
  margin: 1px 3px;
  cursor: pointer;
  position: relative;
  text-overflow: ellipsis;
  display: flex;
  align-items: center;
  min-width: 0;

  &.filled {
    background-color: var(--event-color);
    color: var(--contrasting-color);
    box-shadow: ${ vars.shadows.xs };
  }

  &.${ hasBorderLeft } {
    border-left: 3px solid var(--event-border-left-color);
  }
`

export const hasIndicator = css``

export const indicator = css`
  width: 1rem;
  height: 100%;
  flex: 0 0 auto;
  border-top-left-radius: inherit;
  border-bottom-left-radius: inherit;
  background-color: var(--indicator-color);
  color: var(--indicator-contrast);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 10px;
  font-weight: 700;
  line-height: 1;
`

export const title = css`
  flex: 1 1 auto;
  min-width: 0;
  padding-left: 4px;
`
