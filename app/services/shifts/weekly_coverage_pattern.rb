# frozen_string_literal: true

module Shifts
  class WeeklyCoveragePattern
    SLOTS = [
      ["06:00:00", "14:00:00"],
      ["14:00:00", "22:00:00"],
      ["22:00:00", "06:00:00"],
    ].freeze
    MINIMUM_ATTENDANTS = 5

    def self.attributes(attendants)
      crew = Array(attendants)
      return [] if crew.size < MINIMUM_ATTENDANTS

      hours = Hash.new(0)
      overnights = assign_overnights(crew, hours)
      (0..6).flat_map do |day_of_week|
        blocked = [overnights[day_of_week], overnights[(day_of_week - 1) % 7]].compact
        used = []
        SLOTS.map.with_index do |(starts_at, ends_at), slot_index|
          employee = if slot_index == 2
                       overnights[day_of_week]
                     else
                       pick(crew, hours, blocked + used)
                     end
          used << employee
          hours[employee] += 8 unless slot_index == 2
          {
            day_of_week: day_of_week,
            starts_at: starts_at,
            ends_at: ends_at,
            employee: employee,
          }
        end
      end
    end

    def self.assign_overnights(crew, hours)
      overnights = []
      7.times do |day_of_week|
        blocked = day_of_week.zero? ? [] : [overnights[day_of_week - 1]]
        employee = pick(crew, hours, blocked)
        overnights << employee
        hours[employee] += 8
      end

      if overnights[0] == overnights[6]
        replacement = pick(crew, hours, [overnights[6], overnights[1]].compact)
        hours[overnights[0]] -= 8
        hours[replacement] += 8
        overnights[0] = replacement
      end

      overnights
    end
    private_class_method :assign_overnights

    def self.pick(crew, hours, blocked)
      crew.reject { |employee| blocked.include?(employee) }
        .min_by { |employee| [hours[employee], crew.index(employee)] }
    end
    private_class_method :pick
  end
end
