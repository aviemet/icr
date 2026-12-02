# frozen_string_literal: true

module Auth
  module TwoFactor
    module_function

    def required_for?(user)
      Setting.two_factor_required || enrolled?(user)
    end

    def enrolled?(user)
      user.totp_credential&.confirmed? || user.webauthn_credentials.second_factor.exists?
    end

    def site_requires_enrollment?
      Setting.two_factor_required
    end

    def must_enroll?(user)
      site_requires_enrollment? && !enrolled?(user)
    end

    def challenge_needed_after_password?(user)
      enrolled?(user)
    end

    def challenge_needed_after_passkey?(user, credential:)
      return false if credential.usage == "primary" && credential.authenticator_type == "platform"

      enrolled?(user)
    end

    def challenge_needed_after_magic_link?(user)
      enrolled?(user)
    end
  end
end
