class CategoryPolicy < ApplicationPolicy
  class Scope < ApplicationPolicy::Scope
    def resolve
      return scope.all if admin?
      return scope.all if user.present?

      scope.none
    end
  end

  def index?
    admin? || user.present?
  end

  def show?
    index?
  end

  def create?
    settings_manager?
  end

  def update?
    settings_manager?
  end

  def destroy?
    settings_manager?
  end
end
