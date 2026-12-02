# frozen_string_literal: true

require "rails_helper"

RSpec.describe Auth::TwoFactor do
  it "challenges password login only when a factor is enrolled" do
    user = create(:user)
    expect(described_class.challenge_needed_after_password?(user)).to be(false)

    credential = TotpCredential.new(user: user)
    credential.secret = ROTP::Base32.random
    credential.confirmed_at = Time.current
    credential.save!

    expect(described_class.challenge_needed_after_password?(user.reload)).to be(true)
  end

  it "requires enrollment when the site setting is enabled" do
    Setting.two_factor_required = true
    user = create(:user)

    expect(described_class.must_enroll?(user)).to be(true)
  ensure
    Setting.two_factor_required = false
  end

  it "treats a platform primary passkey as satisfying the second factor" do
    user = create(:user)
    credential = TotpCredential.new(user: user)
    credential.secret = ROTP::Base32.random
    credential.confirmed_at = Time.current
    credential.save!

    passkey = WebauthnCredential.new(
      user: user,
      usage: "primary",
      authenticator_type: "platform",
    )

    expect(described_class.challenge_needed_after_passkey?(user, credential: passkey)).to be(false)
  end
end
