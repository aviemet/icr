require "rails_helper"

RSpec.describe Auth::StepUp do
  let(:user) { mar_staff.first }
  let(:session) { {} }
  let(:step_up) { described_class.new(user:, session:, request: nil) }

  before { Setting.mar_reauthentication_minutes = 15 }

  it "stays fresh only for the configured minutes after a password check" do
    expect(step_up.verify_password(MarSpecHelpers::MAR_PASSWORD)).to be(true)
    expect(step_up).to be_fresh

    travel 16.minutes do
      expect(step_up).not_to be_fresh
    end
  end

  it "stays stale after a wrong password" do
    expect(step_up.verify_password("wrong")).to be(false)
    expect(step_up).not_to be_fresh
  end
end
