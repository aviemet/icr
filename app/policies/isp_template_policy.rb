class IspTemplatePolicy < ApplicationPolicy
  class Scope < ApplicationPolicy::Scope
    def resolve
      scope.all
    end
  end

  private

  def standard_auth(action)
    settings_manager? || super
  end
end
