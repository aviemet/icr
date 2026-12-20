# frozen_string_literal: true

module Auth
  class StepUp
    SESSION_KEY = :step_up_verified_at
    CHALLENGE_KEY = :step_up_webauthn

    def initialize(user:, session:, request:)
      @user = user
      @session = session
      @request = request
    end

    def fresh?
      expires_at.present? && expires_at > Time.current
    end

    def expires_at
      stamped = session[SESSION_KEY]
      return if stamped.blank?

      Time.zone.at(stamped.to_i) + Setting.mar_reauthentication_minutes.to_i.minutes
    end

    def payload
      { verified: fresh?, expires_at: expires_at&.iso8601 }
    end

    def verify_password(password)
      return record_failure("password") if password.blank? || !user.valid_password?(password)

      stamp!("password")
    end

    def passkey_options
      rp = Auth::WebauthnConfig.relying_party
      options = rp.options_for_authentication(
        allow: user.webauthn_credentials.pluck(:external_id),
        user_verification: "required",
      )
      session[CHALLENGE_KEY] = options.challenge
      options
    end

    def verify_passkey(credential_params)
      challenge = session.delete(CHALLENGE_KEY)
      return record_failure("passkey") if challenge.blank?

      stored = user.webauthn_credentials.find_by(external_id: credential_params["id"])
      return record_failure("passkey") if stored.nil?

      verified = Auth::WebauthnConfig.relying_party.verify_authentication(
        credential_params,
        challenge,
        public_key: stored.public_key,
        sign_count: stored.sign_count,
        user_verification: true,
      )
      stored.update!(sign_count: verified.sign_count)
      stamp!("passkey")
    rescue WebAuthn::Error
      record_failure("passkey")
    end

    private

    attr_reader :user, :session, :request

    def stamp!(method) # rubocop:disable Naming/PredicateMethod
      session[SESSION_KEY] = Time.current.to_i
      AuthenticationEvent.record!(user:, event: "step_up_success", request:, metadata: { "method" => method })
      true
    end

    def record_failure(method) # rubocop:disable Naming/PredicateMethod
      AuthenticationEvent.record!(user:, event: "step_up_failure", request:, metadata: { "method" => method })
      false
    end
  end
end
