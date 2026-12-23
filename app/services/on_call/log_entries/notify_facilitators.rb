class OnCall::LogEntries::NotifyFacilitators
  def self.call(log_entry:)
    new(log_entry: log_entry).call
  end

  def initialize(log_entry:)
    @log_entry = log_entry
  end

  def call
    clients = @log_entry.clients.includes(:person, current_manager: { person: :user }).to_a
    return [] if clients.empty?

    clients_by_user = clients.each_with_object(Hash.new { |hash, key| hash[key] = [] }) do |client, grouped|
      user = client.current_manager&.person&.user
      next if user.nil?

      grouped[user] << client
    end

    return [] if clients_by_user.empty?

    href = Rails.application.routes.url_helpers.on_call_log_entry_path(@log_entry)
    label = Setting.on_call_label
    summary_text = ActionController::Base.helpers.strip_tags(@log_entry.summary.to_s).squish.truncate(200)

    clients_by_user.flat_map do |user, user_clients|
      client_names = user_clients.map { |client| client.person.name }.sort.join(", ")

      Notifications::Publish.call(
        users: [user],
        kind: "on_call_log_entry",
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
