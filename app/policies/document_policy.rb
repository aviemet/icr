class DocumentPolicy < ApplicationPolicy
  def show?
    parent_allowed?(:show?)
  end

  def download?
    show?
  end

  def create?
    parent_allowed?(:update?)
  end

  def update?
    parent_allowed?(:update?)
  end

  def destroy?
    parent_allowed?(:update?)
  end

  private

  def parent_allowed?(query)
    parent = parent_record
    return false if parent.nil?

    Pundit.policy!(user, parent).public_send(query)
  end

  def parent_record
    return if record.blank? || record.is_a?(Class)

    owner = record.documentable
    return owner.identificationable if owner.is_a?(Identification)
    return owner.client if owner.is_a?(Client::SupportContact)

    owner
  end
end
