import { router } from "@inertiajs/react"
import { useTranslation } from "react-i18next"

import { Avatar, Box, Group, Image, Stack, Text } from "@/components"
import { DeleteButton } from "@/components/Button"
import { DropzoneField, FormBand } from "@/features"
import { resizeImageToExact } from "@/lib/images/resizeImageToExact"

import * as classes from "./LogoUploadField.css"

interface LogoUploadFieldProps {
	title: string
	description: string
	label: string
	hint: string
	width: number
	height: number
	url?: string
	uploadPath: string
	paramName: string
	removeLabel: string
	preview: "square" | "banner"
	className?: string
}

export function LogoUploadField({
	title,
	description,
	label,
	hint,
	width,
	height,
	url,
	uploadPath,
	paramName,
	removeLabel,
	preview,
	className,
}: LogoUploadFieldProps) {
	const { t } = useTranslation()
	const hasLogo = Boolean(url)

	const uploadLogo = async (fileList: FileList | null) => {
		const file = fileList?.[0]
		if(!file) return

		const resized = await resizeImageToExact(file, width, height)
		router.post(uploadPath, {
			[paramName]: resized,
		}, {
			forceFormData: true,
		})
	}

	return (
		<FormBand title={ title } description={ description } className={ className }>
			<Stack gap="sm" className={ classes.body }>
				<Group gap="md" align="center">
					{ preview === "square"
						? (
							<Avatar src={ url || undefined } radius="md" size={ 96 } color="brand">
								{ t("views.settings.company.logos.square_placeholder") }
							</Avatar>
						)
						: (
							<Box className={ classes.bannerPreview }>
								{ url
									? (
										<Image src={ url } alt={ title } radius="md" />
									)
									: (
										<Box className={ classes.bannerEmpty }>
											<Text size="sm" c="dimmed">
												{ t("views.settings.company.logos.banner_placeholder") }
											</Text>
										</Box>
									) }
							</Box>
						) }
					<Stack gap={ 4 }>
						<Text size="sm" c="dimmed">
							{ t("views.settings.company.logos.dimensions_hint", {
								width,
								height,
							}) }
						</Text>
						{ hasLogo && (
							<DeleteButton
								href={ uploadPath }
								label={ removeLabel }
							/>
						) }
					</Stack>
				</Group>
				<Box className={ classes.dropzone }>
					<DropzoneField
						label={ label }
						hint={ hint }
						accept="image/png,image/jpeg"
						onSelect={ uploadLogo }
					/>
				</Box>
			</Stack>
		</FormBand>
	)
}
