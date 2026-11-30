import { Avatar, type AvatarProps } from "@/components"
import { initials } from "@/lib"
import { usePageProps } from "@/lib/hooks"

export interface SiteLogoProps extends AvatarProps,
	Omit<React.ComponentPropsWithoutRef<"div">, keyof AvatarProps | "id"> {}

export function SiteLogo({ children, ...props }: SiteLogoProps) {
	const { settings } = usePageProps()
	const companyInitials = initials(settings.company_name) ?? "?"

	return (
		<Avatar
			id="site-logo"
			src={ settings.square_logo_url || undefined }
			color="brand"
			{ ...props }
		>
			{ children ?? companyInitials }
		</Avatar>
	)
}
