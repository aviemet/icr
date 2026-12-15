# frozen_string_literal: true

class ShiftSchedulingNoticePolicy < ApplicationPolicy
  def acknowledge?
    admin?
  end
end
