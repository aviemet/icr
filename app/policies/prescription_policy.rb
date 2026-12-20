class PrescriptionPolicy < ApplicationPolicy
  def create?
    manage?(:create)
  end

  def update?
    manage?(:update)
  end

  def change_order?
    manage?(:create)
  end

  def discontinue?
    return false if record.is_a?(Prescription) && record.discontinued?

    manage?(:update)
  end

  def destroy?
    return false if record.is_a?(Prescription) && record_has_mar_history?

    manage?(:destroy)
  end

  private

  def manage?(action)
    return false if user.nil?
    return true if admin?
    return true if job_title_allows?(action, Prescription)

    client = record.is_a?(Prescription) ? record.client : nil
    client.present? && manages_client?(client)
  end

  def record_has_mar_history?
    record.mar_administrations.exists? ||
      record.mar_inventory_entries.exists? ||
      record.mar_doses.where.not(status: :pending).exists?
  end
end
