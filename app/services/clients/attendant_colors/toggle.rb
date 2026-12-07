class Clients::AttendantColors::Toggle
  def self.call(client:, enabled:)
    new(client: client, enabled: enabled).call
  end

  def initialize(client:, enabled:)
    @client = client
    @enabled = enabled
  end

  def call
    Client.transaction do
      @client.update_custom_attendant_colors!(@enabled)
      seed_attendants if @enabled
    end

    @client
  end

  private

  def seed_attendants
    @client.clients_attendants.includes(:attendant).find_each(&:seed_color)
  end
end
