module TwoFactorLoginChallenge
  private

  def stash_pending_login!(user, methods: pending_two_factor_methods_for(user))
    session[:pending_login_user_id] = user.id
    session[:pending_login_email] = user.email
    session[:login_step] = "two_factor"
    session[:pending_two_factor_methods] = methods
  end

  def pending_two_factor_methods_for(user)
    methods = []
    methods << "totp" if user.totp_credential&.confirmed?
    methods << "webauthn" if user.webauthn_credentials.second_factor.exists?
    methods << "recovery" if user.two_factor_recovery_codes.unused.exists?
    methods = %w[totp webauthn recovery] if methods.empty? && Auth::TwoFactor.site_requires_enrollment?
    methods
  end
end
