# frozen_string_literal: true

require "rails_helper"

RSpec.describe Alerts::Collector do
  around do |example|
    Setting.two_factor_required = true
    example.run
  ensure
    Setting.two_factor_required = false
  end

  it "returns no alerts without a user" do
    expect(described_class.for(nil)).to eq([])
  end

  it "alerts an unenrolled user and states the lockout deadline in their time zone" do
    user = create(:user, time_zone: "America/New_York")
    started = Time.utc(2026, 12, 1, 17, 0)
    user.update_columns(two_factor_grace_started_at: started) # rubocop:disable Rails/SkipsModelValidations
    deadline = started + Setting.two_factor_grace_days.days

    alerts = described_class.for(user)

    expect(alerts.map(&:key)).to eq(["two_factor_enrollment"])
    expect(alerts.first.message).to include(deadline.in_time_zone("America/New_York").strftime("%-I:%M %p on %B %-d, %Y"))
  end

  it "explains that the deadline starts at the next sign-in before the grace period begins" do
    user = create(:user)

    expect(described_class.for(user).first.message).to eq(I18n.t("alerts.two_factor.pending"))
  end

  it "stays empty when the site does not require two-factor" do
    Setting.two_factor_required = false

    expect(described_class.for(create(:user))).to eq([])
  end

  it "stays empty once the user has a second factor" do
    user = create(:user)
    credential = TotpCredential.new(user: user)
    credential.secret = ROTP::Base32.random
    credential.confirmed_at = Time.current
    credential.save!

    expect(described_class.for(user.reload)).to eq([])
  end
end
