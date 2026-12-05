# frozen_string_literal: true

require "rails_helper"

RSpec.describe Notifications::Deliver do
  it "enqueues deliver_later for recipients with email and skips blank addresses" do
    with_email = create(:user, email: "director@example.com")
    blank_email = create(:user)
    blank_email.update_columns(email: "") # rubocop:disable Rails/SkipsModelValidations
    message = instance_double(ActionMailer::MessageDelivery, deliver_later: true)

    queued = described_class.call(recipients: [with_email, blank_email, "  "]) { |_recipient| message }

    expect(queued).to eq([with_email])
    expect(message).to have_received(:deliver_later).once
  end

  it "skips a recipient when the block returns nil" do
    user = create(:user, email: "director@example.com")

    queued = described_class.call(recipients: [user]) { nil }

    expect(queued).to eq([])
  end
end
