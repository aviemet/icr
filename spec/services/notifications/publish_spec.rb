require "rails_helper"

RSpec.describe Notifications::Publish do
  include ActiveJob::TestHelper

  before { ActiveJob::Base.queue_adapter = :test }

  def publish(recipients:, requires_acknowledgement: false, dedupe_key: "publish-spec")
    described_class.call(
      rule: "scheduling_alert",
      recipients:,
      kind: "scheduling_alert",
      severity: "info",
      title: "Scheduling alert",
      dedupe_key:,
      requires_acknowledgement:,
    )
  end

  it "publishes nothing when the rule is disabled" do
    NotificationRule.for("scheduling_alert").update!(enabled: false)

    expect { publish(recipients: { create(:user) => %w[bell email] }) }.not_to change(Notification, :count)
  end

  it "creates an unread bell row and queues email when both channels are on" do
    user = create(:user)

    expect { publish(recipients: { user => %w[bell email] }) }.to have_enqueued_mail(NotificationMailer, :alert)
    expect(Notification.find_by!(user:)).to have_attributes(read_at: nil)
  end

  it "delivers each recipient only the channels on their own row" do
    all_channels = create(:user)
    bell_only = create(:user)
    allow(Notifications::SmsDelivery).to receive(:call)

    expect {
      publish(recipients: { all_channels => %w[bell email sms], bell_only => ["bell"] })
    }.to have_enqueued_mail(NotificationMailer, :alert).once

    expect(Notification.find_by!(user: all_channels)).to have_attributes(read_at: nil, emailed_at: be_present)
    expect(Notification.find_by!(user: bell_only)).to have_attributes(read_at: nil, emailed_at: nil)
    expect(Notifications::SmsDelivery).to have_received(:call).once.with(Notification.find_by!(user: all_channels))
  end

  it "stores a read row without email when the bell is off and email is muted by the user" do
    user = create(:user)
    user.notification_preferences.create!(rule_key: "scheduling_alert", muted_channels: ["email"])

    expect { publish(recipients: { user => ["email"] }) }.not_to have_enqueued_mail(NotificationMailer, :alert)
    expect(Notification.find_by!(user:).read_at).to be_present
  end

  it "keeps the bell on for notifications that need acknowledgement" do
    user = create(:user)

    publish(recipients: { user => ["email"] }, requires_acknowledgement: true)

    expect(Notification.find_by!(user:).read_at).to be_nil
  end

  it "deduplicates per user and dedupe key" do
    user = create(:user)

    expect {
      publish(recipients: { user => %w[bell email] })
      publish(recipients: { user => %w[bell email] })
    }.to have_enqueued_mail(NotificationMailer, :alert).once
    expect(Notification.where(user:).count).to eq(1)
  end
end
