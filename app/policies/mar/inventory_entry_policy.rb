class Mar::InventoryEntryPolicy < ApplicationPolicy
  class Scope < ApplicationPolicy::Scope
    def resolve
      scope.where(prescription_id: Prescription.where(client_id: Mar::Access.clients(user).select(:id)).select(:id))
    end
  end

  def index?
    return false if user.nil?

    admin? || standard_auth(:index) || standard_auth(:show)
  end

  def create?
    return false if current_employee.nil?

    standard_auth(:create)
  end

  def count?
    create?
  end

  def adjust?
    return false if current_employee.nil?

    standard_auth(:adjust)
  end

  def resolve_discrepancy?
    return false if current_employee.nil?

    admin? || standard_auth(:update) || Mar::AdministrationPolicy.new(user, Mar::Administration).review?
  end
end
