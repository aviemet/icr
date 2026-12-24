class OnCall::LogEntries::NotifyFacilitators
  RULE_KEY = "on_call_log_entry".freeze

  def self.call(log_entry:)
    new(log_entry: log_entry).call
  end

  def initialize(log_entry:)
    @log_entry = log_entry
  end

  def call
    clients = @log_entry.clients.includes(:person).to_a
    return [] if clients.empty?

    rule = NotificationRule.for(RULE_KEY)
    return [] unless rule.enabled?

    clients_by_user = Hash.new { |hash, key| hash[key] = [] }
    channels_by_user = {}
    clients.each do |client|
      audience = Notifications::Audience.call(rule, client:)
      audience.each_key { |user| clients_by_user[user] << client }
      channels_by_user = Notifications::Audience.merge(channels_by_user, audience)
    end

    return [] if clients_by_user.empty?

    href = Rails.application.routes.url_helpers.on_call_log_entry_path(@log_entry)
    label = Setting.on_call_label
    summary_text = ActionController::Base.helpers.strip_tags(@log_entry.summary.to_s).squish.truncate(200)

    clients_by_user.flat_map do |user, user_clients|
      client_names = user_clients.map { |client| client.person.name }.sort.join(", ")

      Notifications::Publish.call(
        rule: RULE_KEY,
        recipients: { user => channels_by_user.fetch(user) },
        kind: RULE_KEY,
        severity: "info",
        title: "#{label} log entry for #{client_names}",
        body: summary_text.presence,
        href: href,
        subject: @log_entry,
        dedupe_key: "on_call_log_entry:#{@log_entry.id}",
      )
    end
  end
end
