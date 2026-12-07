module AuthenticationHelpers
  def enroll_totp(target_user = user)
    credential = TotpCredential.new(user: target_user)
    credential.secret = ROTP::Base32.random
    credential.confirmed_at = Time.current
    credential.save!
    credential
  end

  def sign_in_with_password(email: user.email, pass: password)
    post user_session_path, params: { user: { email: email, password: pass } }
  end
end

RSpec.configure do |config|
  config.include AuthenticationHelpers, type: :request
end
