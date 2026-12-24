require "rails_helper"
require_relative "../../support/devise"

RSpec.describe "Settings::Users notifications", type: :request do
  login_user(:employee)

  def offer(key, channels_by_relationship)
    rule = NotificationRule.for(key)
    rule.recipients.destroy_all
    channels_by_relationship.each { |relationship, channels| rule.recipients.create!(relationship:, channels:) }
  end

  describe "GET /settings/user/notifications" do
    it "lists enabled rules whose recipient rows offer email or text, with what the user receives" do
      offer("payroll_approval_reminder", "timesheet_approvers" => ["email"], "admins" => %w[bell sms])
      NotificationRule.for("scheduling_alert").update!(enabled: false)
      offer("on_call_log_entry", "client_facilitator" => ["bell"])
      @user.notification_preferences.create!(rule_key: "payroll_approval_reminder", muted_channels: ["sms"])

      get settings_user_notifications_url

      expect_inertia.to render_component "Settings/User/Notifications"
      keys = inertia.props[:rules].pluck(:key)
      expect(keys).to eq(["payroll_approval_reminder"])
      expect(inertia.props[:rules].first[:offered_channels]).to contain_exactly("bell", "email", "sms")
      expect(inertia.props[:received_channels]).to eq({ "payroll_approval_reminder" => ["email"] })
    end
  end

  describe "PATCH /settings/user/notifications" do
    it "mutes the channels the user turns off for their own account" do
      offer("payroll_approval_reminder", "timesheet_approvers" => %w[email sms])
      other_user = create(:user)

      patch settings_user_notifications_url, params: {
        received_channels: { payroll_approval_reminder: ["sms"] },
      }, as: :json

      expect(response).to redirect_to(settings_user_notifications_path)
      expect(@user.notification_preferences.find_by!(rule_key: "payroll_approval_reminder").muted_channels).to eq(["email"])
      expect(other_user.notification_preferences).to be_empty
    end

    it "keeps an existing mute on a channel the agency is not offering" do
      offer("payroll_approval_reminder", "timesheet_approvers" => ["email"])
      @user.notification_preferences.create!(rule_key: "payroll_approval_reminder", muted_channels: ["sms"])

      patch settings_user_notifications_url, params: {
        received_channels: { payroll_approval_reminder: ["email"] },
      }, as: :json

      expect(@user.notification_preferences.find_by!(rule_key: "payroll_approval_reminder").muted_channels).to eq(["sms"])
    end

    it "removes the preference when every offered channel is turned back on" do
      offer("payroll_approval_reminder", "timesheet_approvers" => ["email"])
      @user.notification_preferences.create!(rule_key: "payroll_approval_reminder", muted_channels: ["email"])

      patch settings_user_notifications_url, params: {
        received_channels: { payroll_approval_reminder: ["email"] },
      }, as: :json

      expect(NotificationPreference.where(user: @user)).to be_empty
    end
  end
end
