require "rails_helper"
# == Schema Information
#
# Table name: notification_rules
#
#  id         :uuid             not null, primary key
#  enabled    :boolean          default(TRUE), not null
#  key        :string           not null
#  created_at :datetime         not null
#  updated_at :datetime         not null
#
# Indexes
#
#  index_notification_rules_on_key  (key) UNIQUE
#
require Rails.root.join("db/migrate/20261224020000_create_notification_rules.rb")

RSpec.describe NotificationRule do
  describe ".for" do
    it "creates a missing rule with one recipient row per catalog default" do
      described_class.where(key: "mar_discrepancy").destroy_all
      director = Employee::JobTitle.find_by(slug: "director") || create(:job_title, name: "Director", slug: "director")

      rule = described_class.for("mar_discrepancy")

      expect(rule.enabled).to be(true)
      expect(rule.recipients.map { |recipient| [recipient.relationship, recipient.job_title_id, recipient.channels] })
        .to contain_exactly(["client_facilitator", nil, %w[bell email]], [nil, director.id, %w[bell email]])
    end
  end

  describe "catalog parity with the data migration" do
    it "seeds the same recipients the migration writes for every key" do
      migration_rules = CreateNotificationRules::DEFAULT_RULES.index_by { |rule| rule[:key] }

      expect(migration_rules.keys).to match_array(Notifications::Catalog.rule_keys)
      Notifications::Catalog.entries.each do |entry|
        expect(migration_rules.fetch(entry.key)[:recipients]).to eq(entry.default_recipients)
      end
    end
  end

  describe "recipient validations" do
    it "rejects relationships outside the rule's allowed set" do
      rule = described_class.for("payroll_approval_reminder")
      recipient = rule.recipients.build(relationship: "attendant_on_shift", channels: ["email"])

      expect(recipient).not_to be_valid
      expect(recipient.errors[:relationship]).to be_present
    end

    it "requires the bell on every recipient of a rule that needs acknowledgement" do
      rule = described_class.for("mar_missed")
      recipient = rule.recipients.build(relationship: "on_call", channels: ["email"])

      expect(recipient).not_to be_valid
      expect(recipient.errors[:channels]).to be_present
    end

    it "requires exactly one of relationship or job title" do
      rule = described_class.for("scheduling_alert")
      recipient = rule.recipients.build(relationship: "admins", job_title: create(:job_title), channels: ["bell"])

      expect(recipient).not_to be_valid
    end
  end

  describe "#offered_channels" do
    it "unions the channels across recipient rows" do
      rule = described_class.new(key: "scheduling_alert")
      rule.recipients.build(relationship: "client_facilitator", channels: %w[bell email])
      rule.recipients.build(relationship: "admins", channels: %w[bell sms])

      expect(rule.offered_channels).to contain_exactly("bell", "email", "sms")
    end
  end
end
