# frozen_string_literal: true

class ShiftSchedulingNoticePolicy < ApplicationPolicy
  def acknowledge?
    user&.has_role?(:admin)
  end
end
