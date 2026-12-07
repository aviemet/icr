module ShiftEventHelpers
  def build_shift_event(employee:, starts_at:, ends_at:, client: nil, name: nil, patterns: [])
    event = Calendar::Event.new(
      name: name,
      starts_at: starts_at,
      ends_at: ends_at,
      category_id: Category.type("Calendar::Event").find_or_create_by!(name: "Shift") { |category|
        category.system = true
      }.id,
    )
    if client
      event.event_participants.build(participant: client)
      ClientsAttendant.find_or_create_by!(client: client, attendant: employee) do |assignment|
        assignment.starts_at = 4.years.ago
      end
    end
    event.build_shift(
      employee: employee,
      service_type: ServiceType.find_by(slug: "regular") || create(:service_type, :system),
    )
    patterns.each { |attrs| event.recurring_patterns.build(attrs) }
    event
  end

  def create_shift_event(**)
    build_shift_event(**).tap(&:save!)
  end
end

RSpec.configure do |config|
  config.include ShiftEventHelpers
end
