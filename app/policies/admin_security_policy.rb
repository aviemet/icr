# frozen_string_literal: true

class AdminSecurityPolicy < ApplicationPolicy
  def show?
    admin?
  end

  def update?
    admin?
  end
end
