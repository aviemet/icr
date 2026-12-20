# frozen_string_literal: true

class ReportDefinitionPolicy < ApplicationPolicy
  class Scope < ApplicationPolicy::Scope
    def resolve
      return scope.all if admin?
      return scope.all if job_title_allows?(:index, ReportDefinition)
      return scope.all if employee&.active?

      scope.none
    end

    def runnable_ids
      resolve.select { |definition| ReportDefinitionPolicy.new(user, definition).show? }.map(&:id)
    end
  end

  def index?
    standard_auth(:index) || employee? || false
  end

  def show?
    return runnable? if standard_auth(:show)

    self_service_runnable?
  end

  def create?
    standard_auth(:create)
  end

  def update?
    standard_auth(:update)
  end

  def destroy?
    standard_auth(:destroy)
  end

  private

  def runnable?
    return true if record.is_a?(Class)

    record.runnable_by?(user)
  end

  def self_service_runnable?
    return false unless employee?
    return true if record.is_a?(Class)

    record.reportable.present? && record.reportable.own_scope?(user)
  end
end
