class Mar::AdministrationPolicy < ApplicationPolicy
  class Scope < ApplicationPolicy::Scope
    def resolve
      scope.where(client_id: Mar::Access.clients(user).select(:id))
    end
  end

  def index?
    return false if user.nil?
    return true if admin?

    standard_auth(:index) || standard_auth(:review) || med_pass?
  end

  def show?
    return false if user.nil?
    return standard_auth(:show) || admin? if record.is_a?(Class) || record.nil?

    Mar::Access.new(user).view?(record.client)
  end

  def med_pass?
    return false if current_employee.nil?

    standard_auth(:create)
  end

  def oversee?
    return false if current_employee.nil? && !admin?

    standard_auth(:review)
  end

  def review?
    standard_auth(:review)
  end

  def void?
    return false if current_employee.nil?
    return standard_auth(:void) if record.is_a?(Class) || record.nil?
    return false if record.voided?
    return true if standard_auth(:void)

    own_record_within_grace?
  end

  def follow_up?
    return false if user.nil?
    return standard_auth(:create) if record.is_a?(Class) || record.nil?

    record.administered_by_id == current_employee&.id || review?
  end

  private

  def own_record_within_grace?
    return false unless current_employee && record.administered_by_id == current_employee.id

    record.created_at >= Setting.mar_void_grace_minutes.to_i.minutes.ago
  end
end
