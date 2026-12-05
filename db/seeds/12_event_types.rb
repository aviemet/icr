if Rails.env.development?
  client = Client.second

  if client && client.calendar_events.all_day.empty?
    other_event_category = Category.type("Calendar::Event").find_by!(name: "Other")

    ActiveRecord::Base.transaction do
      10.times do |i|
        starts_at = Date.current + (i * 4).days
        ends_at = i % 3 == 0 ? starts_at + 1.day : starts_at
        event = Calendar::Event.create!({
          category_id: other_event_category.id,
          all_day: true,
          starts_at:,
          ends_at:,
          name: "All Day Event ##{i + 1}",
        })

        EventParticipant.create!(calendar_event: event, participant: client)
      end
    end

    Rails.logger.info "[seeds] all day events"
  end
end
