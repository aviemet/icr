class OperationsPolicy < ApplicationPolicy
  def show?
    incidents? || on_call? || medications? || doctors? || vendors?
  end

  def incidents?
    Pundit.policy!(user, IncidentReport).index?
  end

  def on_call?
    Pundit.policy!(user, OnCall::LogEntry).index?
  end

  def medications?
    Flipper.enabled?(:medication_administration, user) && Pundit.policy!(user, Mar::Administration).oversee?
  end

  def doctors?
    Pundit.policy!(user, Doctor).index?
  end

  def vendors?
    Flipper.enabled?(:vendors, user) && Pundit.policy!(user, Vendor).index?
  end
end
