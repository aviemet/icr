# frozen_string_literal: true

class ReportDefinitionPolicy < ApplicationPolicy
  class Scope < ApplicationPolicy::Scope
    def resolve
      return scope.all if admin?
      return scope.none unless job_title_allows?(:index, ReportDefinition)

      scope.all
    end

    def runnable_ids
      resolve.select { |definition| ReportDefinitionPolicy.new(user, definition).show? }.map(&:id)
    end
  end

  def index?
    standard_auth(:index)
  end

  def show?
    standard_auth(:show) && runnable?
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
end
