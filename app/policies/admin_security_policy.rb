# frozen_string_literal: true

class AdminSecurityPolicy < ApplicationPolicy
  def show?
    settings_manager?
  end

  def update?
    admin?
  end
end
