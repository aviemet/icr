# frozen_string_literal: true

module Notifications
  class Recipients
    def self.directors
      new.directors
    end

    def self.admins
      new.admins
    end

    def directors
      Employees::DirectorRoster.call.includes(person: :user).filter_map { |employee|
        user = employee.person&.user
        next if user.blank? || user.email.blank?

        user
      }.uniq
    end

    def admins
      User.with_role(:admin).where.not(email: [nil, ""]).to_a
    end
  end
end
