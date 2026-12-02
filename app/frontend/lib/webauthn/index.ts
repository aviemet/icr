function bufferToBase64Url(buffer: ArrayBuffer): string {
	const bytes = new Uint8Array(buffer)
	let binary = ""
	bytes.forEach(byte => {
		binary += String.fromCharCode(byte)
	})
	return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "")
}

function base64UrlToBuffer(value: string): ArrayBuffer {
	const padded = value.replace(/-/g, "+").replace(/_/g, "/")
	const pad = padded.length % 4 === 0 ? "" : "=".repeat(4 - (padded.length % 4))
	const binary = atob(padded + pad)
	const bytes = new Uint8Array(binary.length)
	for(let index = 0; index < binary.length; index += 1) {
		bytes[index] = binary.charCodeAt(index)
	}
	return bytes.buffer
}

function publicKeyCredentialToJSON(credential: PublicKeyCredential) {
	const response = credential.response as AuthenticatorAttestationResponse | AuthenticatorAssertionResponse
	const clientDataJSON = bufferToBase64Url(response.clientDataJSON)
	const rawId = bufferToBase64Url(credential.rawId)

	if("attestationObject" in response) {
		return {
			id: credential.id,
			rawId,
			type: credential.type,
			response: {
				clientDataJSON,
				attestationObject: bufferToBase64Url(response.attestationObject),
			},
		}
	}

	return {
		id: credential.id,
		rawId,
		type: credential.type,
		response: {
			clientDataJSON,
			authenticatorData: bufferToBase64Url(response.authenticatorData),
			signature: bufferToBase64Url(response.signature),
			userHandle: response.userHandle ? bufferToBase64Url(response.userHandle) : null,
		},
	}
}

function decodeCreationOptions(options: PublicKeyCredentialCreationOptionsJSON): PublicKeyCredentialCreationOptions {
	return {
		...options,
		challenge: base64UrlToBuffer(options.challenge),
		user: {
			...options.user,
			id: base64UrlToBuffer(options.user.id),
		},
		excludeCredentials: options.excludeCredentials?.map(credential => ({
			...credential,
			id: base64UrlToBuffer(credential.id),
		})),
	} as PublicKeyCredentialCreationOptions
}

function decodeRequestOptions(options: PublicKeyCredentialRequestOptionsJSON): PublicKeyCredentialRequestOptions {
	return {
		...options,
		challenge: base64UrlToBuffer(options.challenge),
		allowCredentials: options.allowCredentials?.map(credential => ({
			...credential,
			id: base64UrlToBuffer(credential.id),
		})),
	} as PublicKeyCredentialRequestOptions
}

type PublicKeyCredentialCreationOptionsJSON = {
	challenge: string
	user: { id: string, name: string, displayName: string }
	excludeCredentials?: Array<{ id: string, type: PublicKeyCredentialType }>
	[key: string]: unknown
}

type PublicKeyCredentialRequestOptionsJSON = {
	challenge: string
	allowCredentials?: Array<{ id: string, type: PublicKeyCredentialType }>
	[key: string]: unknown
}

export async function createWebauthnCredential(optionsJSON: PublicKeyCredentialCreationOptionsJSON) {
	const credential = await navigator.credentials.create({
		publicKey: decodeCreationOptions(optionsJSON),
	}) as PublicKeyCredential | null
	if(!credential) throw new Error("Passkey creation was cancelled")
	return publicKeyCredentialToJSON(credential)
}

export type GetWebauthnAssertionOptions = {
	mediation?: CredentialMediationRequirement
	signal?: AbortSignal
}

export async function getWebauthnAssertion(
	optionsJSON: PublicKeyCredentialRequestOptionsJSON,
	options: GetWebauthnAssertionOptions = {},
) {
	const credential = await navigator.credentials.get({
		publicKey: decodeRequestOptions(optionsJSON),
		mediation: options.mediation,
		signal: options.signal,
	}) as PublicKeyCredential | null
	if(!credential) throw new Error("Passkey sign-in was cancelled")
	return publicKeyCredentialToJSON(credential)
}
