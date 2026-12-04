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

  describe "grace period" do
    around do |example|
      Setting.two_factor_required = true
      example.run
    ensure
      Setting.two_factor_required = false
    end

    it "stamps the grace start once for an unenrolled user" do
      user = create(:user)

      expect(described_class.begin_grace!(user)).to be_present
      stamp = user.reload.two_factor_grace_started_at
      expect(described_class.begin_grace!(user)).to be_nil
      expect(user.reload.two_factor_grace_started_at).to eq(stamp)
    end

    it "skips the enrollment lookup once a stamp exists" do
      user = create(:user)
      described_class.restart_grace!(user)

      allow(user).to receive(:totp_credential).and_call_original
      expect(described_class.begin_grace!(user)).to be_nil
      expect(user).not_to have_received(:totp_credential)
    end

    it "does not stamp when the site does not require two-factor" do
      Setting.two_factor_required = false
      user = create(:user)

      expect(described_class.begin_grace!(user)).to be_nil
      expect(user.reload.two_factor_grace_started_at).to be_nil
    end

    it "locks out exactly when the stamped grace days have elapsed" do
      user = create(:user)
      started = Time.zone.local(2026, 12, 1, 9, 0)
      user.update_columns(two_factor_grace_started_at: started) # rubocop:disable Rails/SkipsModelValidations
      deadline = started + Setting.two_factor_grace_days.days

      expect(described_class.grace_ends_at(user)).to eq(deadline)
      travel_to(deadline - 1.second) { expect(described_class.locked_out?(user)).to be(false) }
      travel_to(deadline) { expect(described_class.locked_out?(user)).to be(true) }
    end

    it "never locks out a user before the grace period has started or after enrollment" do
      user = create(:user)
      expect(described_class.locked_out?(user)).to be(false)

      user.update_columns(two_factor_grace_started_at: 1.year.ago) # rubocop:disable Rails/SkipsModelValidations
      credential = TotpCredential.new(user: user)
      credential.secret = ROTP::Base32.random
      credential.confirmed_at = Time.current
      credential.save!

      expect(described_class.locked_out?(user.reload)).to be(false)
      expect(described_class.enforcement(user)).to be_nil
    end

    it "reports the deadline and days remaining in the enforcement payload" do
      user = create(:user)
      user.update_columns(two_factor_grace_started_at: 1.day.ago) # rubocop:disable Rails/SkipsModelValidations

      payload = described_class.enforcement(user)

      expect(payload).to include(locked_out: false, days_remaining: Setting.two_factor_grace_days - 1)
      expect(Time.zone.parse(payload[:deadline])).to be_within(1.second).of(described_class.grace_ends_at(user))
    end

    it "clears every stamp on reset" do
      users = create_list(:user, 2)
      users.each { |user| described_class.restart_grace!(user) }

      described_class.reset_all_grace!

      expect(User.where.not(two_factor_grace_started_at: nil)).to be_empty
    end
  end
end
