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

    def grace_ends_at(user)
      return unless user.two_factor_grace_started_at

      user.two_factor_grace_started_at + Setting.two_factor_grace_days.days
    end

    def locked_out?(user)
      return false unless must_enroll?(user)

      deadline = grace_ends_at(user)
      deadline.present? && Time.current >= deadline
    end

    def enforcement(user)
      return unless must_enroll?(user)

      deadline = grace_ends_at(user)
      {
        deadline: deadline&.iso8601,
        days_remaining: deadline && [((deadline - Time.current) / 1.day).ceil, 0].max,
        locked_out: locked_out?(user),
      }
    end

    def begin_grace!(user)
      return if user.two_factor_grace_started_at.present?
      return unless must_enroll?(user)

      started_at = Time.current
      user.update_columns(two_factor_grace_started_at: started_at) # rubocop:disable Rails/SkipsModelValidations
      started_at
    end

    def restart_grace!(user)
      user.update_columns(two_factor_grace_started_at: Time.current) # rubocop:disable Rails/SkipsModelValidations
    end

    def reset_all_grace!
      User.unscoped.update_all(two_factor_grace_started_at: nil) # rubocop:disable Rails/SkipsModelValidations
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
