class OnCall::SchedulePagePolicy < ApplicationPolicy
  def show?
    user.present? && user.person.present? && OnCall::Schedule.new.enabled?
  end
end
