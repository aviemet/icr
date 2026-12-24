module NotificationRuleSpecHelpers
  def set_notification_recipients(key, *recipients)
    NotificationRule.for(key).tap do |rule|
      rule.recipients.destroy_all
      recipients.each { |recipient| rule.recipients.create!(**recipient) }
      rule.recipients.reload
    end
  end
end

RSpec.configure do |config|
  config.include NotificationRuleSpecHelpers
end
