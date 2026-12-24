require "rails_helper"
require_relative "../support/devise"

RSpec.describe "/notifications" do
  let(:user) { create(:employee, :employed).then { |employee| create(:user, person: employee.person) } }

  before { sign_in user }

  it "lists only the signed-in user's notifications and counts those needing attention" do
    unread = create(:notification, user: user)
    read = create(:notification, user: user, read_at: Time.current)
    create(:notification)

    get notifications_url
    expect(inertia.props[:notifications].pluck(:id)).to contain_exactly(unread.id, read.id)
    expect(inertia.props[:attention_count]).to eq(1)

    get notifications_url(filter: "attention")
    expect(inertia.props[:notifications].pluck(:id)).to eq([unread.id])
  end

  it "hides another user's notification" do
    other = create(:notification, requires_acknowledgement: true)

    post acknowledge_notification_url(other)

    expect(response).to have_http_status(:not_found)
    expect(other.reload).not_to be_acknowledged
  end

  it "acknowledging also marks the notification read" do
    notification = create(:notification, user: user, requires_acknowledgement: true)

    post acknowledge_notification_url(notification)

    expect(notification.reload).to be_acknowledged.and be_read
  end

  it "read-all leaves notifications that need acknowledgement" do
    plain = create(:notification, user: user)
    urgent = create(:notification, user: user, requires_acknowledgement: true)

    post read_all_notifications_url

    expect(plain.reload).to be_read
    expect(urgent.reload).not_to be_read
  end
end
