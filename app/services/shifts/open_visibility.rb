# frozen_string_literal: true

class Shifts::OpenVisibility
  def self.can_view?(user, client = nil)
    new(user).can_view?(client)
  end

  def self.future_open_shifts_for(user)
    new(user).future_open_shifts
  end

  def self.future_open_count_for_client(user, client)
    new(user).future_open_count_for_client(client)
  end

  def initialize(user)
    @user = user
  end

  def can_view?(client = nil)
    return false if user.blank?
    return true if admin?
    return false if current_employee.blank?
    return true if client.present? && manages_client?(client)

    client.nil? && managed_client_ids.any?
  end

  def future_open_shifts
    return [] unless can_view_any?

    @future_open_shifts ||= Clients::CoverageGaps.upcoming(clients: visible_clients)
  end

  def future_open_count
    future_open_shifts.size
  end

  def future_open_count_for_client(client)
    return 0 unless can_view?(client)

    Clients::CoverageGaps.upcoming(clients: [client]).size
  end

  private

  attr_reader :user

  def can_view_any?
    return false if user.blank?
    return true if admin?

    managed_client_ids.any?
  end

  def admin?
    user.has_role?(:admin)
  end

  def current_employee
    user.person&.employee
  end

  def manages_client?(client)
    return false unless current_employee
    return false unless client.is_a?(Client)

    client.clients_managers.current.exists?(manager: current_employee)
  end

  def managed_client_ids
    return [] unless current_employee

    @managed_client_ids ||= ClientsManager.current
      .where(manager: current_employee)
      .pluck(:client_id)
  end

  def visible_clients
    scope = admin? ? Client.all : Client.where(id: managed_client_ids)
    scope.includes(:person).to_a
  end
end
