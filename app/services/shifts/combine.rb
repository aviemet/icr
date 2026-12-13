module Shifts
  class Combine
    def self.call(earlier:, later:)
      return false unless CombineOffers.combinable?(earlier, later)

      later_ends_at = later.calendar_event.ends_at
      later_event = later.calendar_event
      ApplicationRecord.transaction do
        later.destroy!
        later_event.destroy! if later_event.persisted?
        earlier.calendar_event.update!(ends_at: later_ends_at)
      end

      true
    rescue ActiveRecord::RecordInvalid, ActiveRecord::RecordNotDestroyed
      false
    end
  end
end
